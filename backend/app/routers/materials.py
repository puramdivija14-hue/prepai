import os
import uuid
from typing import List, Optional
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, StudyMaterial, DocumentChunk, Subject, Topic
from ..schemas import MaterialOut, MaterialDetailOut, SubjectOut, SubjectCreate
from ..auth import get_current_user
from ..config import UPLOAD_DIR
from ..services.pdf_service import validate_pdf_file, extract_text_and_chunks

router = APIRouter(prefix="/api/materials", tags=["Study Materials"])

@router.get("/subjects", response_model=List[SubjectOut])
def get_subjects(db: Session = Depends(get_db)):
    """List all available academic subjects."""
    subjects = db.query(Subject).all()
    return subjects

@router.post("/subjects", response_model=SubjectOut)
def create_subject(
    payload: SubjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a new subject."""
    existing = db.query(Subject).filter(Subject.name == payload.name).first()
    if existing:
        return existing
    new_sub = Subject(name=payload.name, code=payload.code, description=payload.description)
    db.add(new_sub)
    db.commit()
    db.refresh(new_sub)
    return new_sub

@router.get("", response_model=List[MaterialOut])
def get_user_materials(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve all study materials owned by the student."""
    materials = db.query(StudyMaterial).filter(StudyMaterial.user_id == current_user.id).all()
    results = []
    for m in materials:
        results.append(
            MaterialOut(
                id=m.id,
                title=m.title,
                filename=m.filename,
                file_size=m.file_size,
                page_count=m.page_count,
                status=m.status,
                is_scanned_notice=m.is_scanned_notice,
                subject_id=m.subject_id,
                subject_name=m.subject.name if m.subject else None,
                folder_id=m.folder_id,
                folder_name=m.folder.name if m.folder else None,
                created_at=m.created_at
            )
        )
    return results

@router.post("/upload", response_model=MaterialOut)
async def upload_study_material(
    file: UploadFile = File(...),
    title: str = Form(...),
    subject_id: Optional[int] = Form(None),
    folder_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Upload PDF notes, extract text and page metadata with PyMuPDF, and index chunks."""
    content = await file.read()
    file_size = len(content)

    is_valid, err_msg = validate_pdf_file(file.filename, file_size)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=err_msg)

    # Save to disk securely
    safe_suffix = Path(file.filename).suffix
    unique_filename = f"{current_user.id}_{uuid.uuid4().hex[:8]}{safe_suffix}"
    saved_path = UPLOAD_DIR / unique_filename

    with open(saved_path, "wb") as f:
        f.write(content)

    # Extract text and chunks using PyMuPDF
    try:
        extraction = extract_text_and_chunks(str(saved_path))
    except Exception as e:
        if saved_path.exists():
            os.remove(saved_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process PDF document: {str(e)}"
        )

    # Create Material entry
    material = StudyMaterial(
        user_id=current_user.id,
        subject_id=subject_id,
        folder_id=folder_id,
        title=title.strip() if title else Path(file.filename).stem,
        filename=file.filename,
        file_path=str(saved_path),
        file_size=file_size,
        page_count=extraction["page_count"],
        status="ready",
        is_scanned_notice=extraction["is_scanned_notice"],
        extracted_text_preview=extraction["preview_text"]
    )
    db.add(material)
    db.commit()
    db.refresh(material)

    # Store document chunks for vector indexing
    for c in extraction["chunks"]:
        chunk_obj = DocumentChunk(
            material_id=material.id,
            chunk_index=c["chunk_index"],
            page_number=c["page_number"],
            content=c["content"]
        )
        db.add(chunk_obj)
    db.commit()

    subject_name = material.subject.name if material.subject else None
    folder_name = material.folder.name if material.folder else None
    return MaterialOut(
        id=material.id,
        title=material.title,
        filename=material.filename,
        file_size=material.file_size,
        page_count=material.page_count,
        status=material.status,
        is_scanned_notice=material.is_scanned_notice,
        subject_id=material.subject_id,
        subject_name=subject_name,
        folder_id=material.folder_id,
        folder_name=folder_name,
        created_at=material.created_at
    )

@router.get("/{material_id}", response_model=MaterialDetailOut)
def get_material_detail(
    material_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get single study material with preview text."""
    material = db.query(StudyMaterial).filter(
        StudyMaterial.id == material_id,
        StudyMaterial.user_id == current_user.id
    ).first()
    if not material:
        raise HTTPException(status_code=404, detail="Study material not found")

    return MaterialDetailOut(
        id=material.id,
        title=material.title,
        filename=material.filename,
        file_size=material.file_size,
        page_count=material.page_count,
        status=material.status,
        is_scanned_notice=material.is_scanned_notice,
        subject_id=material.subject_id,
        subject_name=material.subject.name if material.subject else None,
        extracted_text_preview=material.extracted_text_preview,
        created_at=material.created_at
    )

@router.delete("/{material_id}")
def delete_material(
    material_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a study material and associated chunks."""
    material = db.query(StudyMaterial).filter(
        StudyMaterial.id == material_id,
        StudyMaterial.user_id == current_user.id
    ).first()
    if not material:
        raise HTTPException(status_code=404, detail="Study material not found")

    if os.path.exists(material.file_path):
        try:
            os.remove(material.file_path)
        except Exception:
            pass

    db.delete(material)
    db.commit()
    return {"message": "Study material deleted successfully"}
