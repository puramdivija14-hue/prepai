from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .config import GROQ_API_KEY, GROQ_MODEL
from .models import Subject, Topic
from .routers import auth, materials, tutor, quizzes, analytics, planner, admin, career, timetable, folders, doc_tools, code_runner

# Initialize database schema
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PrepPilot AI Backend API",
    description="Personalized AI Learning Companion REST API for students and academic preparation.",
    version="1.0.0"
)

# CORS Middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development allow all; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(materials.router)
app.include_router(tutor.router)
app.include_router(quizzes.router)
app.include_router(analytics.router)
app.include_router(planner.router)
app.include_router(admin.router)
app.include_router(career.router)
app.include_router(timetable.router)
app.include_router(folders.router)
app.include_router(doc_tools.router)
app.include_router(code_runner.router)

@app.on_event("startup")
def startup_populate_subjects():
    """Seed initial subjects and topics on startup if empty."""
    db = SessionLocal()
    try:
        if db.query(Subject).count() == 0:
            defaults = [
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
            for s_info in defaults:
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
    except Exception as e:
        print(f"Error seeding initial subjects: {e}")
    finally:
        db.close()

@app.get("/")
def root():
    return {
        "service": "PrepPilot AI Backend",
        "status": "operational",
        "version": "1.0.0",
        "docs_url": "/docs"
    }

@app.get("/api/health")
def health_check():
    ai_status = f"Groq active ({GROQ_MODEL})" if GROQ_API_KEY else "Local fallback extractor active"
    return {
        "status": "healthy",
        "ai_provider": ai_status,
        "database": "SQLite connected"
    }
