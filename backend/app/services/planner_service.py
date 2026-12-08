from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..models import ExamDate, QuizAttempt, StudyMaterial, StudyTask, Subject

def generate_personalized_schedule(
    db: Session,
    user_id: int,
    available_hours_per_day: float,
    revision_goal: str = "Comprehensive Readiness"
) -> List[StudyTask]:
    """
    Generate an actionable, realistic revision schedule prioritizing:
    1. Weak topics identified through quiz attempts (accuracy < 60%)
    2. Imminent examination dates
    3. Unfinished or pending revision tasks
    Ensures daily scheduled minutes never exceed available study capacity.
    """
    now = datetime.utcnow()
    today = now.date()
    max_daily_minutes = int(available_hours_per_day * 60)

    # 1. Fetch user's upcoming exams
    exams = db.query(ExamDate).filter(
        ExamDate.user_id == user_id,
        ExamDate.exam_date >= now
    ).order_by(ExamDate.exam_date.asc()).all()

    # 2. Analyze topic performance from actual quiz attempts
    attempts = db.query(QuizAttempt).filter(QuizAttempt.user_id == user_id).all()
    topic_stats: Dict[str, Dict[str, Any]] = {}
    for att in attempts:
        t = att.topic
        if t not in topic_stats:
            topic_stats[t] = {
                "total_questions": 0,
                "correct_answers": 0,
                "subject_name": att.subject.name if att.subject else "General"
            }
        topic_stats[t]["total_questions"] += att.total_questions
        topic_stats[t]["correct_answers"] += att.correct_answers

    weak_topics = []
    moderate_topics = []
    for t, s in topic_stats.items():
        acc = (s["correct_answers"] / s["total_questions"] * 100) if s["total_questions"] > 0 else 0
        item = {
            "topic": t,
            "accuracy": acc,
            "subject_name": s["subject_name"]
        }
        if acc < 60.0:
            weak_topics.append(item)
        elif acc <= 80.0:
            moderate_topics.append(item)

    # Sort weak topics from lowest accuracy upward
    weak_topics.sort(key=lambda x: x["accuracy"])

    # 3. Fetch user's materials / subjects for baseline study tasks if needed
    materials = db.query(StudyMaterial).filter(StudyMaterial.user_id == user_id).all()

    # Clear incomplete auto-generated tasks for this user so we don't duplicate
    db.query(StudyTask).filter(
        StudyTask.user_id == user_id,
        StudyTask.is_completed == False
    ).delete()
    db.commit()

    generated_tasks: List[StudyTask] = []
    current_day_offset = 0
    daily_allocated_minutes = 0

    def get_task_due_date(day_offset: int) -> datetime:
        return datetime.combine(today + timedelta(days=day_offset), datetime.min.time()) + timedelta(hours=18)

    # Priority 1: Weak topics (< 60% accuracy)
    for wt in weak_topics:
        duration = 45 # 45 minute targeted revision chunk
        if daily_allocated_minutes + duration > max_daily_minutes:
            current_day_offset += 1
            daily_allocated_minutes = 0

        # Check if there is an exam for this subject
        rel_exam = next((e for e in exams if e.subject_name.lower() in wt["subject_name"].lower()), None)
        exam_notice = f" prior to {rel_exam.subject_name} exam" if rel_exam else ""

        reason = (
            f"Rule: Urgent revision needed due to low quiz accuracy ({wt['accuracy']:.1f}%){exam_notice}."
        )

        task = StudyTask(
            user_id=user_id,
            title=f"Targeted Revision: {wt['topic']} (Deep Concept Review)",
            subject_name=wt["subject_name"],
            topic=wt["topic"],
            priority="high",
            due_date=get_task_due_date(current_day_offset),
            estimated_minutes=duration,
            is_completed=False,
            rule_reason=reason
        )
        db.add(task)
        generated_tasks.append(task)
        daily_allocated_minutes += duration

    # Priority 2: Imminent Exam Preparation (Next 14 days)
    for ex in exams:
        days_left = (ex.exam_date.date() - today).days
        if days_left <= 14:
            duration = 45
            if daily_allocated_minutes + duration > max_daily_minutes:
                current_day_offset += 1
                daily_allocated_minutes = 0

            reason = f"Rule: High priority exam milestone approaching in {days_left} day(s)."
            task = StudyTask(
                user_id=user_id,
                title=f"Exam Prep & Practice Drill: {ex.subject_name}",
                subject_name=ex.subject_name,
                topic="Comprehensive Exam Review",
                priority="high" if days_left <= 7 else "medium",
                due_date=get_task_due_date(current_day_offset),
                estimated_minutes=duration,
                is_completed=False,
                rule_reason=reason
            )
            db.add(task)
            generated_tasks.append(task)
            daily_allocated_minutes += duration

    # Priority 3: Moderate topics (60% - 80%)
    for mt in moderate_topics:
        duration = 30
        if daily_allocated_minutes + duration > max_daily_minutes:
            current_day_offset += 1
            daily_allocated_minutes = 0

        reason = f"Rule: Strengthen proficiency from moderate accuracy ({mt['accuracy']:.1f}%)."
        task = StudyTask(
            user_id=user_id,
            title=f"Practice Reinforcement: {mt['topic']}",
            subject_name=mt["subject_name"],
            topic=mt["topic"],
            priority="medium",
            due_date=get_task_due_date(current_day_offset),
            estimated_minutes=duration,
            is_completed=False,
            rule_reason=reason
        )
        db.add(task)
        generated_tasks.append(task)
        daily_allocated_minutes += duration

    # Priority 4: Study material note reviews if schedule has room
    if len(generated_tasks) < 4:
        for mat in materials[:3]:
            duration = 30
            if daily_allocated_minutes + duration > max_daily_minutes:
                current_day_offset += 1
                daily_allocated_minutes = 0

            subj = mat.subject.name if mat.subject else "General Studies"
            reason = f"Rule: Baseline review of uploaded notes '{mat.title}'."
            task = StudyTask(
                user_id=user_id,
                title=f"Notes Review: {mat.title}",
                subject_name=subj,
                topic=mat.title,
                priority="low",
                due_date=get_task_due_date(current_day_offset),
                estimated_minutes=duration,
                is_completed=False,
                rule_reason=reason
            )
            db.add(task)
            generated_tasks.append(task)
            daily_allocated_minutes += duration

    # Fallback default task if user has completely empty records
    if not generated_tasks:
        task = StudyTask(
            user_id=user_id,
            title="Initial Diagnostic Quiz & Material Upload",
            subject_name="Orientation",
            topic="Setup & Baseline",
            priority="high",
            due_date=get_task_due_date(0),
            estimated_minutes=30,
            is_completed=False,
            rule_reason="Rule: Upload your first notes and complete a diagnostic quiz to generate customized study priorities."
        )
        db.add(task)
        generated_tasks.append(task)

    db.commit()
    for t in generated_tasks:
        db.refresh(t)

    return generated_tasks
