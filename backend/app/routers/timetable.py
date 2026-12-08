from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, TimetableSlot
from ..schemas import TimetableSlotCreate, TimetableSlotOut
from ..auth import get_current_user

router = APIRouter(prefix="/api/timetable", tags=["Class Timetable"])

AIML_SAMPLE_TIMETABLE = [
    # Monday
    {"day_of_week": "Monday", "start_time": "09:00", "end_time": "10:00", "subject_name": "Machine Learning Fundamentals", "room_number": "Room 304", "teacher_name": "Dr. Sharma", "is_lab": False},
    {"day_of_week": "Monday", "start_time": "10:15", "end_time": "11:15", "subject_name": "Probability & Statistics for AI", "room_number": "Room 201", "teacher_name": "Prof. Rao", "is_lab": False},
    {"day_of_week": "Monday", "start_time": "11:30", "end_time": "13:30", "subject_name": "PyTorch & Deep Learning Lab", "room_number": "AI Lab 2", "teacher_name": "Dr. Sharma", "is_lab": True},
    # Tuesday
    {"day_of_week": "Tuesday", "start_time": "09:30", "end_time": "10:30", "subject_name": "Data Structures & Algorithms", "room_number": "Auditorium B", "teacher_name": "Prof. Verma", "is_lab": False},
    {"day_of_week": "Tuesday", "start_time": "11:00", "end_time": "12:00", "subject_name": "Operating Systems & Concurrency", "room_number": "Room 105", "teacher_name": "Dr. Iyer", "is_lab": False},
    {"day_of_week": "Tuesday", "start_time": "14:00", "end_time": "16:00", "subject_name": "DSA Hands-On Lab", "room_number": "Lab 4", "teacher_name": "Prof. Verma", "is_lab": True},
    # Wednesday
    {"day_of_week": "Wednesday", "start_time": "09:00", "end_time": "10:00", "subject_name": "Neural Networks & Deep Learning", "room_number": "Room 304", "teacher_name": "Dr. Banerjee", "is_lab": False},
    {"day_of_week": "Wednesday", "start_time": "10:15", "end_time": "11:15", "subject_name": "Database Management Systems", "room_number": "Room 205", "teacher_name": "Prof. Gupta", "is_lab": False},
    {"day_of_week": "Wednesday", "start_time": "13:30", "end_time": "15:30", "subject_name": "DBMS & SQL Lab", "room_number": "Computer Lab 1", "teacher_name": "Prof. Gupta", "is_lab": True},
    # Thursday
    {"day_of_week": "Thursday", "start_time": "09:00", "end_time": "10:00", "subject_name": "Linear Algebra & Optimization", "room_number": "Room 201", "teacher_name": "Prof. Rao", "is_lab": False},
    {"day_of_week": "Thursday", "start_time": "10:30", "end_time": "11:30", "subject_name": "Computer Vision & OpenCV", "room_number": "Room 304", "teacher_name": "Dr. Banerjee", "is_lab": False},
    # Friday
    {"day_of_week": "Friday", "start_time": "09:30", "end_time": "11:30", "subject_name": "Computer Vision Project Lab", "room_number": "AI Lab 1", "teacher_name": "Dr. Banerjee", "is_lab": True},
    {"day_of_week": "Friday", "start_time": "14:00", "end_time": "16:00", "subject_name": "Weekly Hackathon & Mentorship Clinic", "room_number": "Innovation Hub", "teacher_name": "Guest Mentors", "is_lab": True},
    # Saturday
    {"day_of_week": "Saturday", "start_time": "10:00", "end_time": "12:00", "subject_name": "Self-Study & PrepPilot AI Revision", "room_number": "Library / Online", "teacher_name": "Independent", "is_lab": False}
]

@router.get("", response_model=List[TimetableSlotOut])
def get_timetable(
    day_of_week: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve personal class timetable."""
    query = db.query(TimetableSlot).filter(TimetableSlot.user_id == current_user.id)
    if day_of_week:
        query = query.filter(TimetableSlot.day_of_week == day_of_week)
    return query.order_by(TimetableSlot.start_time.asc()).all()

@router.post("", response_model=TimetableSlotOut)
def add_timetable_slot(
    payload: TimetableSlotCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a class or lab to student's weekly timetable."""
    slot = TimetableSlot(
        user_id=current_user.id,
        day_of_week=payload.day_of_week,
        start_time=payload.start_time,
        end_time=payload.end_time,
        subject_name=payload.subject_name,
        room_number=payload.room_number,
        teacher_name=payload.teacher_name,
        is_lab=payload.is_lab or False
    )
    db.add(slot)
    db.commit()
    db.refresh(slot)
    return slot

@router.delete("/{slot_id}")
def delete_timetable_slot(
    slot_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a timetable slot."""
    slot = db.query(TimetableSlot).filter(
        TimetableSlot.id == slot_id,
        TimetableSlot.user_id == current_user.id
    ).first()
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")
    db.delete(slot)
    db.commit()
    return {"message": "Timetable slot deleted successfully"}

@router.post("/seed-sample")
def seed_sample_aiml_timetable(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Initialize student's schedule with a standard B.Tech 2nd Year AIML timetable."""
    # If already populated, return existing
    existing = db.query(TimetableSlot).filter(TimetableSlot.user_id == current_user.id).count()
    if existing == 0:
        for s in AIML_SAMPLE_TIMETABLE:
            slot = TimetableSlot(
                user_id=current_user.id,
                day_of_week=s["day_of_week"],
                start_time=s["start_time"],
                end_time=s["end_time"],
                subject_name=s["subject_name"],
                room_number=s["room_number"],
                teacher_name=s["teacher_name"],
                is_lab=s["is_lab"]
            )
            db.add(slot)
        db.commit()
    return {"message": "B.Tech AIML schedule populated successfully!"}
