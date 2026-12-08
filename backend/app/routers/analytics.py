from typing import List, Dict, Any
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, QuizAttempt, StudyTask, ExamDate, Subject
from ..schemas import AnalyticsSummary, TopicPerformance, SubjectPerformance, QuizAttemptSummary
from ..auth import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["Performance Analytics"])

@router.get("/dashboard", response_model=AnalyticsSummary)
def get_analytics_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Derive performance metrics from actual stored student quiz attempts and tasks.
    """
    now = datetime.utcnow()

    # 1. Fetch all quiz attempts
    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == current_user.id
    ).order_by(QuizAttempt.created_at.desc()).all()

    total_quizzes = len(attempts)
    total_q = sum(a.total_questions for a in attempts)
    total_correct = sum(a.correct_answers for a in attempts)
    overall_accuracy = round((total_correct / total_q * 100.0), 1) if total_q > 0 else 0.0

    # 2. Topic aggregation
    topic_map: Dict[str, Dict[str, Any]] = {}
    for a in attempts:
        t = a.topic
        if t not in topic_map:
            topic_map[t] = {"total": 0, "correct": 0, "attempts": 0}
        topic_map[t]["total"] += a.total_questions
        topic_map[t]["correct"] += a.correct_answers
        topic_map[t]["attempts"] += 1

    weak_topics: List[TopicPerformance] = []
    strong_topics: List[TopicPerformance] = []

    for t, data in topic_map.items():
        acc = round((data["correct"] / data["total"] * 100.0), 1) if data["total"] > 0 else 0.0
        status_label = "weak" if acc < 60.0 else ("strong" if acc >= 80.0 else "moderate")
        item = TopicPerformance(
            topic=t,
            accuracy=acc,
            attempts_count=data["attempts"],
            status=status_label
        )
        if acc < 60.0:
            weak_topics.append(item)
        elif acc >= 80.0:
            strong_topics.append(item)

    weak_topics.sort(key=lambda x: x.accuracy)
    strong_topics.sort(key=lambda x: x.accuracy, reverse=True)

    # 3. Subject-wise aggregation
    subject_map: Dict[str, Dict[str, Any]] = {}
    for a in attempts:
        sub_name = a.subject.name if a.subject else "General Practice"
        if sub_name not in subject_map:
            subject_map[sub_name] = {"total": 0, "correct": 0}
        subject_map[sub_name]["total"] += a.total_questions
        subject_map[sub_name]["correct"] += a.correct_answers

    subject_performance: List[SubjectPerformance] = []
    for s_name, data in subject_map.items():
        acc = round((data["correct"] / data["total"] * 100.0), 1) if data["total"] > 0 else 0.0
        subject_performance.append(
            SubjectPerformance(
                subject=s_name,
                accuracy=acc,
                total_questions=data["total"]
            )
        )

    # 4. Tasks and exams count
    completed_task_records = db.query(StudyTask).filter(
        StudyTask.user_id == current_user.id,
        StudyTask.is_completed == True
    ).all()
    completed_tasks = len(completed_task_records)

    pending_tasks = db.query(StudyTask).filter(
        StudyTask.user_id == current_user.id,
        StudyTask.is_completed == False
    ).count()

    upcoming_exams = db.query(ExamDate).filter(
        ExamDate.user_id == current_user.id,
        ExamDate.exam_date >= now
    ).count()

    # 5. Genuine Real-Time Streak (consecutive active calendar days)
    activity_dates = set()
    for a in attempts:
        if a.created_at:
            activity_dates.add(a.created_at.date())
    for t in completed_task_records:
        if t.completed_at:
            activity_dates.add(t.completed_at.date())
        elif t.due_date:
            activity_dates.add(t.due_date.date())

    streak_days = 0
    today_date = now.date()
    yesterday_date = today_date - timedelta(days=1)

    if today_date in activity_dates:
        curr = today_date
        while curr in activity_dates:
            streak_days += 1
            curr -= timedelta(days=1)
    elif yesterday_date in activity_dates:
        curr = yesterday_date
        while curr in activity_dates:
            streak_days += 1
            curr -= timedelta(days=1)
    else:
        streak_days = 0

    # 6. Real-Time Study Time & Average Score
    task_minutes = sum((t.estimated_minutes or 30) for t in completed_task_records)
    quiz_minutes = total_q * 1.5
    total_study_hours = round((task_minutes + quiz_minutes) / 60.0, 1)

    avg_score = round(sum(a.score_percentage for a in attempts) / total_quizzes, 1) if total_quizzes > 0 else 0.0

    # 7. Real-Time Progress Percentage
    total_tasks = completed_tasks + pending_tasks
    if total_tasks > 0:
        overall_progress = round((completed_tasks / total_tasks) * 100.0, 1)
    elif total_quizzes > 0:
        overall_progress = min(100.0, round(total_quizzes * 10.0, 1))
    else:
        overall_progress = 0.0

    # 8. Recent attempts summary
    recent = [
        QuizAttemptSummary(
            id=a.id,
            topic=a.topic,
            difficulty=a.difficulty,
            total_questions=a.total_questions,
            correct_answers=a.correct_answers,
            score_percentage=a.score_percentage,
            created_at=a.created_at,
            subject_name=a.subject.name if a.subject else None
        )
        for a in attempts[:6]
    ]

    return AnalyticsSummary(
        overall_accuracy=overall_accuracy,
        total_quizzes_taken=total_quizzes,
        total_questions_answered=total_q,
        completed_revision_tasks=completed_tasks,
        pending_revision_tasks=pending_tasks,
        upcoming_exams_count=upcoming_exams,
        learning_streak_days=streak_days,
        study_time_hours=total_study_hours,
        overall_progress_percentage=overall_progress,
        average_score=avg_score,
        subject_performance=subject_performance,
        recent_attempts=recent,
        weak_topics=weak_topics,
        strong_topics=strong_topics
    )

@router.post("/reset-progress")
def reset_student_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Resets all student quiz attempts, answers, questions, study tasks and exam dates to 0.
    Enables a completely fresh start for interactive demo presentations.
    """
    from ..models import QuizAnswer, QuizQuestion

    # 1. Delete quiz attempts and child records
    user_attempts = db.query(QuizAttempt).filter(QuizAttempt.user_id == current_user.id).all()
    for att in user_attempts:
        questions = db.query(QuizQuestion).filter(QuizQuestion.attempt_id == att.id).all()
        for q in questions:
            db.query(QuizAnswer).filter(QuizAnswer.question_id == q.id).delete()
            db.delete(q)
        db.delete(att)

    # 2. Delete study tasks
    db.query(StudyTask).filter(StudyTask.user_id == current_user.id).delete()

    # 3. Delete exam targets
    db.query(ExamDate).filter(ExamDate.user_id == current_user.id).delete()

    db.commit()

    return {
        "status": "success",
        "message": "Student progress, quizzes, tasks, and exam targets have been reset to zero for a fresh interactive demo!"
    }
