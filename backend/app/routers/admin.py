from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, StudyMaterial, DocumentChunk, QuizAttempt, Subject, Topic
from ..schemas import AdminStats, MaterialOut
from ..auth import get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Admin Panel"])

@router.get("/stats", response_model=AdminStats)
def get_admin_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Retrieve platform aggregate metrics. Requires admin credentials."""
    total_users = db.query(User).count()
    total_materials = db.query(StudyMaterial).count()
    total_chunks = db.query(DocumentChunk).count()
    total_quizzes = db.query(QuizAttempt).count()
    subjects_count = db.query(Subject).count()

    return AdminStats(
        total_users=total_users,
        total_materials=total_materials,
        total_chunks=total_chunks,
        total_quizzes=total_quizzes,
        subjects_count=subjects_count
    )

@router.get("/materials", response_model=List[MaterialOut])
def get_all_materials(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """List materials across platform for administrative review."""
    materials = db.query(StudyMaterial).all()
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
                created_at=m.created_at
            )
        )
    return results

@router.post("/seed-sample-data")
def seed_academic_subjects(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Seed initial curriculum subjects and topics."""
    default_subjects = [
        {
            "name": "Data Structures & Algorithms",
            "code": "CS201",
            "description": "Fundamental structures including trees, graphs, heaps, and asymptotic algorithm analysis.",
            "topics": ["Binary Search Trees", "Sorting Algorithms", "Graph Traversal", "Dynamic Programming"]
        },
        {
            "name": "Database Systems",
            "code": "CS302",
            "description": "Relational algebra, SQL, B+ tree indexing, transaction management, and ACID guarantees.",
            "topics": ["Database Indexing", "Normalization", "Transactions & Concurrency", "Query Optimization"]
        },
        {
            "name": "Operating Systems",
            "code": "CS305",
            "description": "Process scheduling, thread concurrency, virtual memory paging, and file systems.",
            "topics": ["Memory Management", "CPU Scheduling", "Deadlocks & Semaphores", "File System Architecture"]
        },
        {
            "name": "Computer Networks",
            "code": "CS308",
            "description": "OSI and TCP/IP protocol stacks, routing algorithms, transport layer protocols, and security.",
            "topics": ["TCP/IP Protocols", "Routing Algorithms", "Congestion Control", "Network Security"]
        }
    ]

    added_count = 0
    for s_info in default_subjects:
        existing = db.query(Subject).filter(Subject.name == s_info["name"]).first()
        if not existing:
            subject = Subject(
                name=s_info["name"],
                code=s_info["code"],
                description=s_info["description"]
            )
            db.add(subject)
            db.commit()
            db.refresh(subject)
            for t_name in s_info["topics"]:
                topic = Topic(subject_id=subject.id, name=t_name)
                db.add(topic)
            db.commit()
            added_count += 1

    return {"message": f"Successfully initialized {added_count} academic subjects and associated topics."}
