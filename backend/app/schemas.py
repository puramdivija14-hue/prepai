from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field

# ----------------- Auth & User Schemas -----------------
class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = None
    is_admin: Optional[bool] = False

class UserLogin(BaseModel):
    username_or_email: str
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    username: str
    full_name: Optional[str] = None
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

# ----------------- Subject & Topic Schemas -----------------
class TopicOut(BaseModel):
    id: int
    name: str
    description: Optional[str] = None

    class Config:
        from_attributes = True

class SubjectCreate(BaseModel):
    name: str
    code: Optional[str] = None
    description: Optional[str] = None

class SubjectOut(BaseModel):
    id: int
    name: str
    code: Optional[str] = None
    description: Optional[str] = None
    topics: List[TopicOut] = []

    class Config:
        from_attributes = True

# ----------------- Study Materials Schemas -----------------
class MaterialOut(BaseModel):
    id: int
    title: str
    filename: str
    file_size: int
    page_count: int
    status: str
    is_scanned_notice: bool
    subject_id: Optional[int] = None
    subject_name: Optional[str] = None
    folder_id: Optional[int] = None
    folder_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class MaterialDetailOut(MaterialOut):
    extracted_text_preview: Optional[str] = None

# ----------------- AI Tutor Schemas -----------------
class TutorAskRequest(BaseModel):
    question: str = Field(..., min_length=2)
    material_id: Optional[int] = None
    subject_id: Optional[int] = None

class TutorSourceRef(BaseModel):
    document_name: str
    page_number: int
    snippet: str

class TutorAskResponse(BaseModel):
    answer: str
    is_grounded: bool
    sources: List[TutorSourceRef] = []
    confidence_note: Optional[str] = None

# ----------------- Quiz Schemas -----------------
class QuizGenerateRequest(BaseModel):
    subject_id: Optional[int] = None
    material_id: Optional[int] = None
    topic: str
    question_count: int = Field(5, ge=1, le=15)
    difficulty: str = Field("medium", pattern="^(easy|medium|hard)$")

class QuizQuestionOut(BaseModel):
    id: int
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    source_page: Optional[int] = None
    source_material_title: Optional[str] = None

    class Config:
        from_attributes = True

class QuizAttemptOut(BaseModel):
    id: int
    topic: str
    difficulty: str
    total_questions: int
    questions: List[QuizQuestionOut]

class SingleAnswerSubmit(BaseModel):
    question_id: int
    selected_option: str # A, B, C, D

class QuizSubmitRequest(BaseModel):
    answers: List[SingleAnswerSubmit]

class QuestionFeedback(BaseModel):
    question_id: int
    question_text: str
    user_selected_option: Optional[str]
    correct_option: str
    is_correct: bool
    explanation: str
    source_page: Optional[int] = None
    source_material_title: Optional[str] = None

class QuizResultOut(BaseModel):
    attempt_id: int
    total_questions: int
    correct_answers: int
    score_percentage: float
    topic: str
    difficulty: str
    completed_at: datetime
    feedback: List[QuestionFeedback]

class QuizAttemptSummary(BaseModel):
    id: int
    topic: str
    difficulty: str
    total_questions: int
    correct_answers: int
    score_percentage: float
    created_at: datetime
    subject_name: Optional[str] = None

    class Config:
        from_attributes = True

# ----------------- Analytics Schemas -----------------
class TopicPerformance(BaseModel):
    topic: str
    accuracy: float
    attempts_count: int
    status: str # "weak" (< 60%), "moderate" (60-80%), "strong" (> 80%)

class SubjectPerformance(BaseModel):
    subject: str
    accuracy: float
    total_questions: int

class AnalyticsSummary(BaseModel):
    overall_accuracy: float
    total_quizzes_taken: int
    total_questions_answered: int
    completed_revision_tasks: int
    pending_revision_tasks: int
    upcoming_exams_count: int
    learning_streak_days: int = 0
    study_time_hours: float = 0.0
    overall_progress_percentage: float = 0.0
    average_score: float = 0.0
    subject_performance: List[SubjectPerformance]
    recent_attempts: List[QuizAttemptSummary]
    weak_topics: List[TopicPerformance]
    strong_topics: List[TopicPerformance]

# ----------------- Study Planner Schemas -----------------
class ExamDateCreate(BaseModel):
    subject_name: str
    exam_date: datetime
    target_score: Optional[float] = 85.0
    notes: Optional[str] = None

class ExamDateOut(BaseModel):
    id: int
    subject_name: str
    exam_date: datetime
    target_score: float
    notes: Optional[str] = None
    days_remaining: int

    class Config:
        from_attributes = True

class StudyPlanGenerateRequest(BaseModel):
    available_hours_per_day: float = Field(..., ge=0.5, le=12.0)
    revision_goal: Optional[str] = "Comprehensive Exam Readiness"

class StudyTaskOut(BaseModel):
    id: int
    title: str
    subject_name: str
    topic: str
    priority: str # high, medium, low
    due_date: datetime
    estimated_minutes: int
    is_completed: bool
    completed_at: Optional[datetime] = None
    rule_reason: Optional[str] = None

    class Config:
        from_attributes = True

class StudyTaskUpdate(BaseModel):
    is_completed: Optional[bool] = None
    due_date: Optional[datetime] = None

# ----------------- Admin Schemas -----------------
class AdminStats(BaseModel):
    total_users: int
    total_materials: int
    total_chunks: int
    total_quizzes: int
    subjects_count: int

# ----------------- Folder Schemas -----------------
class FolderCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    color: Optional[str] = "#3b82f6"
    description: Optional[str] = None

class FolderOut(BaseModel):
    id: int
    name: str
    color: str
    description: Optional[str] = None
    created_at: datetime
    materials_count: Optional[int] = 0

    class Config:
        from_attributes = True

# ----------------- Hackathons & Certifications Schemas -----------------
class CareerItemCreate(BaseModel):
    item_type: str = Field(..., pattern="^(hackathon|certification)$")
    title: str = Field(..., min_length=2, max_length=255)
    organizer: str = Field(..., min_length=2, max_length=200)
    url: Optional[str] = None
    deadline_or_target: Optional[datetime] = None
    status: Optional[str] = Field("interested", pattern="^(interested|registered|in_progress|completed|won)$")
    resume_weight: Optional[str] = Field("High Impact", pattern="^(High Impact|Essential Foundation|Specialized Distinction)$")
    skills_acquired: Optional[str] = None
    notes: Optional[str] = None

class CareerItemUpdate(BaseModel):
    title: Optional[str] = None
    organizer: Optional[str] = None
    url: Optional[str] = None
    deadline_or_target: Optional[datetime] = None
    status: Optional[str] = None
    resume_weight: Optional[str] = None
    skills_acquired: Optional[str] = None
    notes: Optional[str] = None

class CareerItemOut(BaseModel):
    id: int
    item_type: str
    title: str
    organizer: str
    url: Optional[str] = None
    deadline_or_target: Optional[datetime] = None
    status: str
    resume_weight: str
    skills_acquired: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# ----------------- Timetable & Class Schedule Schemas -----------------
class TimetableSlotCreate(BaseModel):
    day_of_week: str = Field(..., pattern="^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$")
    start_time: str = Field(..., pattern="^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$") # HH:MM
    end_time: str = Field(..., pattern="^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$") # HH:MM
    subject_name: str = Field(..., min_length=2, max_length=150)
    room_number: Optional[str] = None
    teacher_name: Optional[str] = None
    is_lab: Optional[bool] = False

class TimetableSlotOut(BaseModel):
    id: int
    day_of_week: str
    start_time: str
    end_time: str
    subject_name: str
    room_number: Optional[str] = None
    teacher_name: Optional[str] = None
    is_lab: bool
    created_at: datetime

    class Config:
        from_attributes = True

# ----------------- General Chatbot / ChatGPT / Gemini Schemas -----------------
class ChatMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str

class ChatAssistantRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    history: Optional[List[ChatMessage]] = []
    mode: Optional[str] = Field("general", pattern="^(general|hackathon_brainstorm|code_helper|resume_review)$")
    use_model: Optional[str] = "gemini" # "gemini", "groq", "auto"

class ChatAssistantResponse(BaseModel):
    reply: str
    model_used: str
    suggestions: Optional[List[str]] = []

class UserKeyUpdate(BaseModel):
    gemini_api_key: Optional[str] = None
