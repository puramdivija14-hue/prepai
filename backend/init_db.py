import os
from pathlib import Path
from datetime import datetime, timedelta
import fitz # PyMuPDF

from app.database import engine, Base, SessionLocal
from app.models import (
    User, Subject, Topic, Folder, StudyMaterial, DocumentChunk,
    QuizAttempt, QuizQuestion, QuizAnswer, ExamDate, StudyTask,
    HackathonCertification, TimetableSlot
)
from app.auth import hash_password
from app.services.pdf_service import extract_text_and_chunks
from app.routers.career import CURATED_AIML_CAREER_ITEMS
from app.routers.timetable import AIML_SAMPLE_TIMETABLE
from app.routers.folders import DEFAULT_FOLDERS

def init_and_seed_database():
    print("Recreating database schema...")
    # Drop and recreate all tables
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # 1. Create Demo Student User
        demo_user = User(
            email="student1@preppilot.edu",
            username="student1",
            hashed_password=hash_password("Password123!"),
            full_name="Alex Mercer (AIML 2nd Year)",
            is_admin=True,
            gemini_api_key=None,
            created_at=datetime.utcnow()
        )
        db.add(demo_user)
        db.commit()
        db.refresh(demo_user)
        print(f"Created demo user: {demo_user.username} (ID: {demo_user.id})")

        # 2. Seed Subjects and Topics
        default_subjects = [
            {
                "name": "Data Structures & Algorithms",
                "code": "CS201",
                "description": "Trees, sorting, graphs, and asymptotic algorithm complexity analysis.",
                "topics": ["Binary Search Trees", "Sorting Algorithms", "Graph Traversal", "Dynamic Programming"]
            },
            {
                "name": "Machine Learning & AI",
                "code": "AIML202",
                "description": "Supervised learning, loss functions, regression, classification, and neural foundations.",
                "topics": ["Linear & Logistic Regression", "Neural Network Architecture", "Model Evaluation Metrics", "Gradient Descent"]
            },
            {
                "name": "Database Management Systems",
                "code": "CS302",
                "description": "Relational algebra, SQL, B+ trees, ACID transactions, and indexing.",
                "topics": ["Database Indexing", "Normalization", "Transactions & Concurrency", "Query Optimization"]
            },
            {
                "name": "Operating Systems",
                "code": "CS305",
                "description": "Process scheduling, thread concurrency, virtual memory paging, and file systems.",
                "topics": ["Memory Management", "CPU Scheduling", "Deadlocks & Semaphores", "File System Architecture"]
            }
        ]

        created_subjects = {}
        for s_data in default_subjects:
            subj = Subject(name=s_data["name"], code=s_data["code"], description=s_data["description"])
            db.add(subj)
            db.commit()
            db.refresh(subj)
            created_subjects[subj.name] = subj
            for t_name in s_data["topics"]:
                topic = Topic(subject_id=subj.id, name=t_name)
                db.add(topic)
            db.commit()
        print(f"Created {len(created_subjects)} subjects.")

        # 3. Create Default Vault Folders
        created_folders = {}
        for f_data in DEFAULT_FOLDERS:
            folder = Folder(
                user_id=demo_user.id,
                name=f_data["name"],
                color=f_data["color"],
                description=f_data["description"]
            )
            db.add(folder)
            db.commit()
            db.refresh(folder)
            created_folders[folder.name] = folder
        print(f"Created {len(created_folders)} vault folders.")

        # 4. Ingest and Index Sample PDF
        sample_pdf = Path(__file__).resolve().parent.parent / "sample_notes" / "Data_Structures_and_Algorithms.pdf"
        if sample_pdf.exists():
            extraction = extract_text_and_chunks(str(sample_pdf))
            dsa_subject = created_subjects.get("Data Structures & Algorithms")
            sem_folder = list(created_folders.values())[0]

            material = StudyMaterial(
                user_id=demo_user.id,
                subject_id=dsa_subject.id if dsa_subject else None,
                folder_id=sem_folder.id if sem_folder else None,
                title="CS201 Algorithms & Trees",
                filename="Data_Structures_and_Algorithms.pdf",
                file_path=str(sample_pdf),
                file_size=sample_pdf.stat().st_size,
                page_count=extraction["page_count"],
                status="ready",
                is_scanned_notice=False,
                extracted_text_preview=extraction["preview_text"]
            )
            db.add(material)
            db.commit()
            db.refresh(material)

            for c in extraction["chunks"]:
                chunk = DocumentChunk(
                    material_id=material.id,
                    chunk_index=c["chunk_index"],
                    page_number=c["page_number"],
                    content=c["content"]
                )
                db.add(chunk)
            db.commit()
            print(f"Indexed sample PDF with {len(extraction['chunks'])} chunks.")

        # 5. Seed B.Tech AIML Class Timetable
        for slot_data in AIML_SAMPLE_TIMETABLE:
            slot = TimetableSlot(
                user_id=demo_user.id,
                day_of_week=slot_data["day_of_week"],
                start_time=slot_data["start_time"],
                end_time=slot_data["end_time"],
                subject_name=slot_data["subject_name"],
                room_number=slot_data["room_number"],
                teacher_name=slot_data["teacher_name"],
                is_lab=slot_data["is_lab"]
            )
            db.add(slot)
        db.commit()
        print(f"Created {len(AIML_SAMPLE_TIMETABLE)} timetable slots.")

        # 6. Seed High-Weight Hackathons and Certifications
        now = datetime.utcnow()
        for c_data in CURATED_AIML_CAREER_ITEMS:
            item = HackathonCertification(
                user_id=demo_user.id,
                item_type=c_data["item_type"],
                title=c_data["title"],
                organizer=c_data["organizer"],
                url=c_data["url"],
                deadline_or_target=now + timedelta(days=45),
                status=c_data["status"],
                resume_weight=c_data["resume_weight"],
                skills_acquired=c_data["skills_acquired"],
                notes=c_data["notes"]
            )
            db.add(item)
        db.commit()
        print(f"Created {len(CURATED_AIML_CAREER_ITEMS)} career items.")

        # 7. Start cleanly from ZERO: No forced exams, no artificial quiz attempts, and no pre-baked tasks.
        # The user's journey starts from zero and increases organically as they take quizzes and set goals.
        print("Default user initialized with zero exams and zero tasks for clean interactive progress.")

        print("Database initialized and seeded successfully!")
    finally:
        db.close()

if __name__ == "__main__":
    init_and_seed_database()
