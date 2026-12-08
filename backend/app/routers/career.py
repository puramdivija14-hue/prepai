from typing import List, Optional
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, HackathonCertification
from ..schemas import CareerItemCreate, CareerItemUpdate, CareerItemOut
from ..auth import get_current_user

router = APIRouter(prefix="/api/career", tags=["Hackathons & Certifications"])

CURATED_AIML_CAREER_ITEMS = [
    {
        "item_type": "hackathon",
        "title": "Smart India Hackathon (SIH) — AI & Smart Automation",
        "organizer": "Ministry of Education / AICTE",
        "url": "https://sih.gov.in",
        "status": "interested",
        "resume_weight": "High Impact",
        "skills_acquired": "Full-stack AI, Computer Vision, FastAPI, Hardware-Software Integration",
        "notes": "Prestigious nationwide hackathon. Winning or reaching the Grand Finale adds exceptional weight to campus placements and Tier-1 company resumes."
    },
    {
        "item_type": "hackathon",
        "title": "Kaggle Community & Featured Competitions",
        "organizer": "Kaggle / Google",
        "url": "https://www.kaggle.com/competitions",
        "status": "interested",
        "resume_weight": "High Impact",
        "skills_acquired": "Feature Engineering, LightGBM, PyTorch, Ensembling, EDA",
        "notes": "Target Kaggle Notebooks or Competitions Master rank. Demonstrates real-world data science problem-solving capabilities."
    },
    {
        "item_type": "hackathon",
        "title": "Major League Hacking (MLH) Hackathon League",
        "organizer": "MLH / GitHub",
        "url": "https://mlh.io",
        "status": "interested",
        "resume_weight": "High Impact",
        "skills_acquired": "Rapid Prototyping, Git Collaboration, LLM APIs, WebSockets",
        "notes": "Global weekend hackathons with industry mentorship and prizes."
    },
    {
        "item_type": "certification",
        "title": "AWS Certified Machine Learning - Specialty (MLS-C01)",
        "organizer": "Amazon Web Services (AWS)",
        "url": "https://aws.amazon.com/certification/certified-machine-learning-specialty/",
        "status": "in_progress",
        "resume_weight": "Specialized Distinction",
        "skills_acquired": "SageMaker, Data Engineering, ML Modeling, Cloud Deployment",
        "notes": "Top-tier industry cloud certification highly valued by enterprise tech firms, finance, and AI consulting recruiters."
    },
    {
        "item_type": "certification",
        "title": "Deep Learning Specialization by Andrew Ng",
        "organizer": "DeepLearning.AI / Coursera",
        "url": "https://www.coursera.org/specializations/deep-learning",
        "status": "completed",
        "resume_weight": "Essential Foundation",
        "skills_acquired": "CNNs, RNNs, Transformers, Optimization, Hyperparameter Tuning",
        "notes": "The gold-standard curriculum for foundational deep learning theory and numpy/pytorch neural network implementation."
    },
    {
        "item_type": "certification",
        "title": "Google Cloud Professional Machine Learning Engineer",
        "organizer": "Google Cloud",
        "url": "https://cloud.google.com/learn/certification/machine-learning-engineer",
        "status": "interested",
        "resume_weight": "Specialized Distinction",
        "skills_acquired": "Vertex AI, BigQuery ML, TensorFlow, MLOps, CI/CD for ML",
        "notes": "Demonstrates enterprise MLOps architecture and production deployment expertise."
    }
]

@router.get("", response_model=List[CareerItemOut])
def get_user_career_items(
    item_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve all hackathons and certifications tracked by the student."""
    query = db.query(HackathonCertification).filter(HackathonCertification.user_id == current_user.id)
    if item_type:
        query = query.filter(HackathonCertification.item_type == item_type)
    return query.order_by(HackathonCertification.created_at.desc()).all()

@router.post("", response_model=CareerItemOut)
def create_career_item(
    payload: CareerItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a new hackathon or certification target."""
    item = HackathonCertification(
        user_id=current_user.id,
        item_type=payload.item_type,
        title=payload.title,
        organizer=payload.organizer,
        url=payload.url,
        deadline_or_target=payload.deadline_or_target,
        status=payload.status or "interested",
        resume_weight=payload.resume_weight or "High Impact",
        skills_acquired=payload.skills_acquired,
        notes=payload.notes
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.patch("/{item_id}", response_model=CareerItemOut)
def update_career_item(
    item_id: int,
    payload: CareerItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update progress, status, or details of a hackathon/certification."""
    item = db.query(HackathonCertification).filter(
        HackathonCertification.id == item_id,
        HackathonCertification.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    for field, val in payload.dict(exclude_unset=True).items():
        setattr(item, field, val)

    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}")
def delete_career_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Remove a hackathon or certification item."""
    item = db.query(HackathonCertification).filter(
        HackathonCertification.id == item_id,
        HackathonCertification.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(item)
    db.commit()
    return {"message": "Career item removed successfully"}

@router.post("/seed-recommendations", response_model=List[CareerItemOut])
def seed_aiml_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Seed student's profile with high-resume-weight AIML hackathons and certifications."""
    added = []
    now = datetime.utcnow()
    for rec in CURATED_AIML_CAREER_ITEMS:
        # Check if already added
        existing = db.query(HackathonCertification).filter(
            HackathonCertification.user_id == current_user.id,
            HackathonCertification.title == rec["title"]
        ).first()
        if not existing:
            item = HackathonCertification(
                user_id=current_user.id,
                item_type=rec["item_type"],
                title=rec["title"],
                organizer=rec["organizer"],
                url=rec["url"],
                deadline_or_target=now + timedelta(days=45),
                status=rec["status"],
                resume_weight=rec["resume_weight"],
                skills_acquired=rec["skills_acquired"],
                notes=rec["notes"]
            )
            db.add(item)
            added.append(item)

    db.commit()
    for item in added:
        db.refresh(item)
    return get_user_career_items(db=db, current_user=current_user)
