import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey
)
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    is_admin = Column(Boolean, default=False, nullable=False)
    # Optional user-saved Gemini API key for personal use
    gemini_api_key = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    study_materials = relationship("StudyMaterial", back_populates="user", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="user", cascade="all, delete-orphan")
    exam_dates = relationship("ExamDate", back_populates="user", cascade="all, delete-orphan")
    study_tasks = relationship("StudyTask", back_populates="user", cascade="all, delete-orphan")
    folders = relationship("Folder", back_populates="user", cascade="all, delete-orphan")
    career_items = relationship("HackathonCertification", back_populates="user", cascade="all, delete-orphan")
    timetable_slots = relationship("TimetableSlot", back_populates="user", cascade="all, delete-orphan")


class Folder(Base):
    __tablename__ = "folders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    color = Column(String(50), default="#3b82f6") # hex color code
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="folders")
    materials = relationship("StudyMaterial", back_populates="folder")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), unique=True, nullable=False)
    code = Column(String(50), unique=True, nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    topics = relationship("Topic", back_populates="subject", cascade="all, delete-orphan")
    study_materials = relationship("StudyMaterial", back_populates="subject")


class Topic(Base):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    name = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)

    subject = relationship("Subject", back_populates="topics")


class StudyMaterial(Base):
    __tablename__ = "study_materials"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True)
    folder_id = Column(Integer, ForeignKey("folders.id"), nullable=True)
    title = Column(String(255), nullable=False)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=False) # bytes
    page_count = Column(Integer, default=0, nullable=False)
    status = Column(String(50), default="ready") # uploading, processed, error
    is_scanned_notice = Column(Boolean, default=False)
    extracted_text_preview = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="study_materials")
    subject = relationship("Subject", back_populates="study_materials")
    folder = relationship("Folder", back_populates="materials")
    chunks = relationship("DocumentChunk", back_populates="material", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="material")


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(Integer, primary_key=True, index=True)
    material_id = Column(Integer, ForeignKey("study_materials.id"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    page_number = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    embedding_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    material = relationship("StudyMaterial", back_populates="chunks")


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True)
    material_id = Column(Integer, ForeignKey("study_materials.id"), nullable=True)
    topic = Column(String(150), nullable=False)
    difficulty = Column(String(50), default="medium")
    total_questions = Column(Integer, default=0, nullable=False)
    correct_answers = Column(Integer, default=0, nullable=False)
    score_percentage = Column(Float, default=0.0, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="quiz_attempts")
    subject = relationship("Subject")
    material = relationship("StudyMaterial", back_populates="quiz_attempts")
    questions = relationship("QuizQuestion", back_populates="attempt", cascade="all, delete-orphan")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    attempt_id = Column(Integer, ForeignKey("quiz_attempts.id"), nullable=False)
    question_text = Column(Text, nullable=False)
    option_a = Column(Text, nullable=False)
    option_b = Column(Text, nullable=False)
    option_c = Column(Text, nullable=False)
    option_d = Column(Text, nullable=False)
    correct_option = Column(String(10), nullable=False)
    explanation = Column(Text, nullable=False)
    source_page = Column(Integer, nullable=True)
    source_material_title = Column(String(255), nullable=True)

    attempt = relationship("QuizAttempt", back_populates="questions")
    answers = relationship("QuizAnswer", back_populates="question", cascade="all, delete-orphan")


class QuizAnswer(Base):
    __tablename__ = "quiz_answers"

    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("quiz_questions.id"), nullable=False)
    user_selected_option = Column(String(10), nullable=True)
    is_correct = Column(Boolean, default=False, nullable=False)

    question = relationship("QuizQuestion", back_populates="answers")


class ExamDate(Base):
    __tablename__ = "exam_dates"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    subject_name = Column(String(150), nullable=False)
    exam_date = Column(DateTime, nullable=False)
    target_score = Column(Float, default=85.0)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="exam_dates")


class StudyTask(Base):
    __tablename__ = "study_tasks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    subject_name = Column(String(150), nullable=False)
    topic = Column(String(150), nullable=False)
    priority = Column(String(50), default="medium")
    due_date = Column(DateTime, nullable=False)
    estimated_minutes = Column(Integer, default=45, nullable=False)
    is_completed = Column(Boolean, default=False, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    rule_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="study_tasks")


class HackathonCertification(Base):
    __tablename__ = "hackathons_certifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    item_type = Column(String(50), nullable=False) # 'hackathon' or 'certification'
    title = Column(String(255), nullable=False)
    organizer = Column(String(200), nullable=False) # e.g. "Kaggle", "AWS", "Google Cloud", "SIH"
    url = Column(String(500), nullable=True)
    deadline_or_target = Column(DateTime, nullable=True)
    status = Column(String(50), default="interested") # 'interested', 'registered', 'in_progress', 'completed', 'won'
    resume_weight = Column(String(50), default="High Impact") # 'High Impact', 'Essential Foundation', 'Specialized Distinction'
    skills_acquired = Column(String(255), nullable=True) # e.g. 'PyTorch, Transformers, LLMs'
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="career_items")


class TimetableSlot(Base):
    __tablename__ = "timetable_slots"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    day_of_week = Column(String(20), nullable=False) # "Monday", "Tuesday", etc.
    start_time = Column(String(10), nullable=False) # "09:00" (24h)
    end_time = Column(String(10), nullable=False) # "10:30" (24h)
    subject_name = Column(String(150), nullable=False)
    room_number = Column(String(50), nullable=True)
    teacher_name = Column(String(150), nullable=True)
    is_lab = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="timetable_slots")
