from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..schemas import (
    TutorAskRequest, TutorAskResponse, TutorSourceRef,
    ChatAssistantRequest, ChatAssistantResponse, UserKeyUpdate
)
from ..auth import get_current_user
from ..services.vector_service import retrieve_relevant_chunks
from ..services.ai_service import generate_tutor_answer, generate_general_chat_answer

router = APIRouter(prefix="/api/tutor", tags=["AI Tutor & Copilot"])

@router.post("/ask", response_model=TutorAskResponse)
def ask_tutor(
    payload: TutorAskRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    RAG-grounded AI Tutor endpoint.
    Retrieves vector-similar chunks from the student's study materials,
    constructs context with page references, and produces a verified grounded answer.
    """
    chunks = retrieve_relevant_chunks(
        db=db,
        user_id=current_user.id,
        query=payload.question,
        material_id=payload.material_id,
        subject_id=payload.subject_id,
        top_k=4,
        min_score_threshold=0.08
    )

    tutor_result = generate_tutor_answer(
        question=payload.question,
        retrieved_chunks=chunks,
        user_gemini_key=current_user.gemini_api_key
    )

    source_models = [
        TutorSourceRef(
            document_name=s["document_name"],
            page_number=s["page_number"],
            snippet=s["snippet"]
        )
        for s in tutor_result["sources"]
    ]

    return TutorAskResponse(
        answer=tutor_result["answer"],
        is_grounded=tutor_result["is_grounded"],
        sources=source_models,
        confidence_note=tutor_result.get("confidence_note")
    )

@router.post("/chat", response_model=ChatAssistantResponse)
def chat_copilot(
    payload: ChatAssistantRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Interactive ChatGPT/Gemini-style AI Copilot for:
    - Hackathon project ideation & system architectures
    - Coding assistance (Python, PyTorch, React, FastAPI)
    - Resume optimization (XYZ bullet points)
    - B.Tech AIML core concept breakdowns
    """
    history_dicts = [{"role": m.role, "content": m.content} for m in payload.history]
    result = generate_general_chat_answer(
        prompt=payload.prompt,
        history=history_dicts,
        mode=payload.mode or "general",
        user_gemini_key=current_user.gemini_api_key,
        preferred_model=payload.use_model or "gemini"
    )
    return ChatAssistantResponse(
        reply=result["reply"],
        model_used=result["model_used"],
        suggestions=result.get("suggestions", [])
    )

@router.post("/api-key")
def update_user_api_key(
    payload: UserKeyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Save or update user's personal Google Gemini API key."""
    current_user.gemini_api_key = payload.gemini_api_key.strip() if payload.gemini_api_key else None
    db.commit()
    return {
        "message": "Gemini API key updated successfully!",
        "has_key": bool(current_user.gemini_api_key)
    }

@router.get("/api-key-status")
def get_user_api_key_status(current_user: User = Depends(get_current_user)):
    """Check if user has configured an API key."""
    from ..config import GEMINI_API_KEY, GROQ_API_KEY
    return {
        "has_personal_gemini_key": bool(current_user.gemini_api_key),
        "has_system_gemini_key": bool(GEMINI_API_KEY),
        "has_system_groq_key": bool(GROQ_API_KEY),
    }
