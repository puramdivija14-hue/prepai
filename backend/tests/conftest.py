import pytest
import os
import fitz # PyMuPDF
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db
from app.models import User, Subject, Topic
from app.auth import hash_password

# Use in-memory SQLite for testing
TEST_DATABASE_URL = "sqlite:///./test_preppilot.db"
test_engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)
    if os.path.exists("./test_preppilot.db"):
        try:
            os.remove("./test_preppilot.db")
        except Exception:
            pass

@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

@pytest.fixture
def sample_pdf_path(tmp_path):
    """Generate a valid test PDF file using PyMuPDF."""
    pdf_file = tmp_path / "test_algorithms.pdf"
    doc = fitz.open()
    
    # Page 1
    page1 = doc.new_page()
    page1.insert_text(
        (50, 72),
        "Data Structures and Algorithms Study Notes.\n\n"
        "Binary Search Trees (BST) maintain keys in sorted order. "
        "The left subtree contains keys less than the root, and the right subtree contains keys greater than the root. "
        "Searching in a balanced BST takes O(log n) time. In-order traversal visits nodes in ascending order."
    )
    
    # Page 2
    page2 = doc.new_page()
    page2.insert_text(
        (50, 72),
        "Sorting Algorithms.\n\n"
        "Merge Sort is a divide-and-conquer algorithm with guaranteed O(n log n) worst-case time complexity. "
        "Insertion Sort has a best-case time complexity of O(n) when the list is already sorted."
    )
    
    doc.save(str(pdf_file))
    doc.close()
    return str(pdf_file)

@pytest.fixture
def scanned_pdf_path(tmp_path):
    """Generate a PDF with almost no text to simulate a scanned document."""
    pdf_file = tmp_path / "scanned_doc.pdf"
    doc = fitz.open()
    doc.new_page() # blank page
    doc.save(str(pdf_file))
    doc.close()
    return str(pdf_file)
