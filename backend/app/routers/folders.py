from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, Folder, StudyMaterial
from ..schemas import FolderCreate, FolderOut
from ..auth import get_current_user

router = APIRouter(prefix="/api/folders", tags=["Document Vault Folders"])

DEFAULT_FOLDERS = [
    {"name": "Semester Notes (B.Tech AIML)", "color": "#3b82f6", "description": "Core course lecture notes & theory"},
    {"name": "Hackathons & Competition Resources", "color": "#10b981", "description": "Problem statements, starter code, and ideas"},
    {"name": "Certifications & Exam Cheatsheets", "color": "#f59e0b", "description": "AWS, GCP, Coursera revision summaries"},
    {"name": "AIML Research Papers & ArXiv", "color": "#8b5cf6", "description": "Transformers, GANs, and Deep Learning papers"}
]

@router.get("", response_model=List[FolderOut])
def get_folders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve all document folders created by the student."""
    folders = db.query(Folder).filter(Folder.user_id == current_user.id).all()
    
    # If student has no folders yet, auto-create helpful starter folders
    if not folders:
        for f_data in DEFAULT_FOLDERS:
            new_f = Folder(
                user_id=current_user.id,
                name=f_data["name"],
                color=f_data["color"],
                description=f_data["description"]
            )
            db.add(new_f)
        db.commit()
        folders = db.query(Folder).filter(Folder.user_id == current_user.id).all()

    results = []
    for f in folders:
        mat_count = db.query(StudyMaterial).filter(
            StudyMaterial.folder_id == f.id,
            StudyMaterial.user_id == current_user.id
        ).count()
        results.append(
            FolderOut(
                id=f.id,
                name=f.name,
                color=f.color,
                description=f.description,
                created_at=f.created_at,
                materials_count=mat_count
            )
        )
    return results

@router.post("", response_model=FolderOut)
def create_folder(
    payload: FolderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new vault folder."""
    folder = Folder(
        user_id=current_user.id,
        name=payload.name.strip(),
        color=payload.color or "#3b82f6",
        description=payload.description
    )
    db.add(folder)
    db.commit()
    db.refresh(folder)
    return FolderOut(
        id=folder.id,
        name=folder.name,
        color=folder.color,
        description=folder.description,
        created_at=folder.created_at,
        materials_count=0
    )

@router.delete("/{folder_id}")
def delete_folder(
    folder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a folder and unassign its files."""
    folder = db.query(Folder).filter(
        Folder.id == folder_id,
        Folder.user_id == current_user.id
    ).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    # Unassign materials
    db.query(StudyMaterial).filter(StudyMaterial.folder_id == folder.id).update({"folder_id": None})
    db.delete(folder)
    db.commit()
    return {"message": "Folder deleted successfully"}

@router.patch("/materials/{material_id}/move")
def move_material_to_folder(
    material_id: int,
    folder_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Move a study material into a folder (or unassign if folder_id is None)."""
    material = db.query(StudyMaterial).filter(
        StudyMaterial.id == material_id,
        StudyMaterial.user_id == current_user.id
    ).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")

    if folder_id:
        f = db.query(Folder).filter(
            Folder.id == folder_id,
            Folder.user_id == current_user.id
        ).first()
        if not f:
            raise HTTPException(status_code=404, detail="Target folder not found")

    material.folder_id = folder_id
    db.commit()
    return {"message": "Material moved successfully"}
