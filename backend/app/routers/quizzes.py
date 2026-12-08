from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, QuizAttempt, QuizQuestion, QuizAnswer, StudyMaterial, DocumentChunk
from ..schemas import (
    QuizGenerateRequest, QuizAttemptOut, QuizQuestionOut,
    QuizSubmitRequest, QuizResultOut, QuestionFeedback, QuizAttemptSummary
)
from ..auth import get_current_user
from ..services.quiz_service import generate_questions_from_chunks_or_topic

router = APIRouter(prefix="/api/quizzes", tags=["Quiz Practice"])

@router.post("/generate", response_model=QuizAttemptOut)
def generate_quiz(
    payload: QuizGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate topic-based multiple choice quiz.
    Uses Groq LLM if configured, otherwise extracts from document chunks or curated topic curriculum.
    Stores the attempt and questions securely on the backend.
    """
    # Collect context chunks if material or subject was specified
    chunks_data = []
    if payload.material_id:
        chunks = db.query(DocumentChunk, StudyMaterial).join(
            StudyMaterial, DocumentChunk.material_id == StudyMaterial.id
        ).filter(
            StudyMaterial.id == payload.material_id,
            StudyMaterial.user_id == current_user.id
        ).all()
        chunks_data = [
            {
                "content": c[0].content,
                "page_number": c[0].page_number,
                "document_title": c[1].title
            }
            for c in chunks
        ]
    elif payload.subject_id:
        chunks = db.query(DocumentChunk, StudyMaterial).join(
            StudyMaterial, DocumentChunk.material_id == StudyMaterial.id
        ).filter(
            StudyMaterial.subject_id == payload.subject_id,
            StudyMaterial.user_id == current_user.id
        ).limit(15).all()
        chunks_data = [
            {
                "content": c[0].content,
                "page_number": c[0].page_number,
                "document_title": c[1].title
            }
            for c in chunks
        ]

    generated = generate_questions_from_chunks_or_topic(
        topic=payload.topic,
        difficulty=payload.difficulty,
        question_count=payload.question_count,
        chunks=chunks_data,
        user_gemini_key=current_user.gemini_api_key
    )

    if not generated:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not generate questions for this topic and material. Please try another topic or upload notes."
        )

    # Create QuizAttempt record
    attempt = QuizAttempt(
        user_id=current_user.id,
        subject_id=payload.subject_id,
        material_id=payload.material_id,
        topic=payload.topic,
        difficulty=payload.difficulty,
        total_questions=len(generated),
        correct_answers=0,
        score_percentage=0.0
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    question_models = []
    for q in generated:
        qq = QuizQuestion(
            attempt_id=attempt.id,
            question_text=q["question_text"],
            option_a=q["option_a"],
            option_b=q["option_b"],
            option_c=q["option_c"],
            option_d=q["option_d"],
            correct_option=q["correct_option"],
            explanation=q["explanation"],
            source_page=q.get("source_page"),
            source_material_title=q.get("source_material_title")
        )
        db.add(qq)
        db.commit()
        db.refresh(qq)

        # Do NOT expose correct_option or explanation to client prior to quiz submission!
        question_models.append(
            QuizQuestionOut(
                id=qq.id,
                question_text=qq.question_text,
                option_a=qq.option_a,
                option_b=qq.option_b,
                option_c=qq.option_c,
                option_d=qq.option_d,
                source_page=qq.source_page,
                source_material_title=qq.source_material_title
            )
        )

    return QuizAttemptOut(
        id=attempt.id,
        topic=attempt.topic,
        difficulty=attempt.difficulty,
        total_questions=attempt.total_questions,
        questions=question_models
    )

@router.post("/{attempt_id}/submit", response_model=QuizResultOut)
def submit_quiz_attempt(
    attempt_id: int,
    payload: QuizSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Evaluate student answers on the backend, update attempt scores,
    and return immediate detailed feedback and explanations.
    """
    attempt = db.query(QuizAttempt).filter(
        QuizAttempt.id == attempt_id,
        QuizAttempt.user_id == current_user.id
    ).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Quiz attempt not found")

    questions = db.query(QuizQuestion).filter(QuizQuestion.attempt_id == attempt.id).all()
    q_map = {q.id: q for q in questions}

    user_answers_map = {ans.question_id: ans.selected_option.upper().strip() for ans in payload.answers}

    correct_count = 0
    feedback_list = []

    for q in questions:
        selected = user_answers_map.get(q.id)
        is_corr = (selected == q.correct_option)
        if is_corr:
            correct_count += 1

        # Save to QuizAnswer
        qa = QuizAnswer(
            question_id=q.id,
            user_selected_option=selected,
            is_correct=is_corr
        )
        db.add(qa)

        feedback_list.append(
            QuestionFeedback(
                question_id=q.id,
                question_text=q.question_text,
                user_selected_option=selected,
                correct_option=q.correct_option,
                is_correct=is_corr,
                explanation=q.explanation,
                source_page=q.source_page,
                source_material_title=q.source_material_title
            )
        )

    total_q = len(questions)
    score_pct = (correct_count / total_q * 100.0) if total_q > 0 else 0.0

    attempt.correct_answers = correct_count
    attempt.score_percentage = round(score_pct, 1)
    db.commit()
    db.refresh(attempt)

    return QuizResultOut(
        attempt_id=attempt.id,
        total_questions=total_q,
        correct_answers=correct_count,
        score_percentage=attempt.score_percentage,
        topic=attempt.topic,
        difficulty=attempt.difficulty,
        completed_at=attempt.created_at,
        feedback=feedback_list
    )

@router.get("/history", response_model=List[QuizAttemptSummary])
def get_quiz_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve history of completed quiz attempts for the student."""
    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == current_user.id
    ).order_by(QuizAttempt.created_at.desc()).all()

    return [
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
        for a in attempts
    ]
