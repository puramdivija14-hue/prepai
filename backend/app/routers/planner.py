from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, StudyTask, ExamDate
from ..schemas import (
    StudyTaskOut, StudyTaskUpdate, StudyPlanGenerateRequest,
    ExamDateCreate, ExamDateOut
)
from ..auth import get_current_user
from ..services.planner_service import generate_personalized_schedule

router = APIRouter(prefix="/api/planner", tags=["Study Planner"])

@router.get("/tasks", response_model=List[StudyTaskOut])
def get_study_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve study tasks for the current student."""
    tasks = db.query(StudyTask).filter(
        StudyTask.user_id == current_user.id
    ).order_by(StudyTask.due_date.asc()).all()
    return tasks

@router.post("/generate", response_model=List[StudyTaskOut])
def generate_plan(
    payload: StudyPlanGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate an actionable study plan tailored to weak topics,
    imminent exam milestones, and daily study hour capacity.
    """
    tasks = generate_personalized_schedule(
        db=db,
        user_id=current_user.id,
        available_hours_per_day=payload.available_hours_per_day,
        revision_goal=payload.revision_goal or "Comprehensive Exam Readiness"
    )
    return tasks

@router.patch("/tasks/{task_id}", response_model=StudyTaskOut)
def update_study_task(
    task_id: int,
    payload: StudyTaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark a task completed or reschedule its due date."""
    task = db.query(StudyTask).filter(
        StudyTask.id == task_id,
        StudyTask.user_id == current_user.id
    ).first()
    if not task:
        raise HTTPException(status_code=404, detail="Study task not found")

    if payload.is_completed is not None:
        task.is_completed = payload.is_completed
        task.completed_at = datetime.utcnow() if payload.is_completed else None

    if payload.due_date is not None:
        task.due_date = payload.due_date

    db.commit()
    db.refresh(task)
    return task

@router.get("/exams", response_model=List[ExamDateOut])
def get_exams(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve upcoming exams for the student with days remaining."""
    exams = db.query(ExamDate).filter(
        ExamDate.user_id == current_user.id
    ).order_by(ExamDate.exam_date.asc()).all()

    now = datetime.utcnow().date()
    results = []
    for e in exams:
        days_left = max(0, (e.exam_date.date() - now).days)
        results.append(
            ExamDateOut(
                id=e.id,
                subject_name=e.subject_name,
                exam_date=e.exam_date,
                target_score=e.target_score or 85.0,
                notes=e.notes,
                days_remaining=days_left
            )
        )
    return results

@router.post("/exams", response_model=ExamDateOut)
def create_exam(
    payload: ExamDateCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a new upcoming examination date."""
    exam = ExamDate(
        user_id=current_user.id,
        subject_name=payload.subject_name,
        exam_date=payload.exam_date,
        target_score=payload.target_score or 85.0,
        notes=payload.notes
    )
    db.add(exam)
    db.commit()
    db.refresh(exam)

    now = datetime.utcnow().date()
    days_left = max(0, (exam.exam_date.date() - now).days)
    return ExamDateOut(
        id=exam.id,
        subject_name=exam.subject_name,
        exam_date=exam.exam_date,
        target_score=exam.target_score,
        notes=exam.notes,
        days_remaining=days_left
    )

@router.delete("/exams/{exam_id}")
def delete_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an exam date entry."""
    exam = db.query(ExamDate).filter(
        ExamDate.id == exam_id,
        ExamDate.user_id == current_user.id
    ).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam entry not found")

    db.delete(exam)
    db.commit()
    return {"message": "Exam date removed successfully"}
