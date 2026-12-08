import io
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@pytest.fixture
def auth_headers():
    # Login as student1
    login_res = client.post(
        "/api/auth/login",
        json={"username_or_email": "student1", "password": "Password123!"}
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_generate_word_document(auth_headers):
    payload = {
        "title": "B.Tech Data Structures Lab Report",
        "subject": "Data Structures & Algorithms",
        "doc_type": "lab_report",
        "student_name": "Student",
        "roll_number": "221FA04000",
        "content_text": "Implementation and analysis of Binary Search Tree operations.",
        "include_observation_table": True,
        "code_snippet": "print('BST validation passed')",
        "code_language": "python"
    }
    res = client.post("/api/docs/generate-word", json=payload, headers=auth_headers)
    assert res.status_code == 200
    assert "application/vnd.openxmlformats-officedocument.wordprocessingml.document" in res.headers["content-type"]
    assert len(res.content) > 1000

def test_generate_ppt_presentation(auth_headers):
    payload = {
        "title": "Deep Learning Seminar",
        "subtitle": "Convolutional Neural Networks & Optimization",
        "presenter_name": "Student",
        "topic": "Convolutional Neural Networks",
        "slides": [
            {"title": "1. Introduction to CNNs", "bullets": ["Local receptive fields", "Shared weights", "Spatial pooling"]}
        ]
    }
    res = client.post("/api/docs/generate-ppt", json=payload, headers=auth_headers)
    assert res.status_code == 200
    assert "application/vnd.openxmlformats-officedocument.presentationml.presentation" in res.headers["content-type"]
    assert len(res.content) > 1000

def test_generate_excel_sheet(auth_headers):
    payload = {
        "title": "SGPA_Grade_Calculator",
        "sheet_type": "grade_calculator"
    }
    res = client.post("/api/docs/generate-excel", json=payload, headers=auth_headers)
    assert res.status_code == 200
    assert "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" in res.headers["content-type"]
    assert len(res.content) > 1000

def test_universal_converter_txt_to_docx(auth_headers):
    sample_text = b"B.Tech Lab Experiment 1\n\nAim: Implement Dijkstra's Algorithm."
    files = {"file": ("experiment1.txt", sample_text, "text/plain")}
    data = {"target_format": "docx"}
    res = client.post("/api/docs/convert", files=files, data=data, headers=auth_headers)
    assert res.status_code == 200
    assert "wordprocessingml.document" in res.headers["content-type"]
    assert len(res.content) > 500

def test_universal_converter_txt_to_pdf(auth_headers):
    sample_text = b"B.Tech Computer Networks Lab Manual\nExperiment: Subnetting & Routing Table."
    files = {"file": ("manual.txt", sample_text, "text/plain")}
    data = {"target_format": "pdf"}
    res = client.post("/api/docs/convert", files=files, data=data, headers=auth_headers)
    assert res.status_code == 200
    assert "application/pdf" in res.headers["content-type"]
    assert len(res.content) > 500

def test_universal_converter_csv_to_xlsx(auth_headers):
    sample_csv = b"RollNo,Subject,Internal,External\n221FA04001,DSA,38,55\n221FA04002,DBMS,36,52"
    files = {"file": ("grades.csv", sample_csv, "text/csv")}
    data = {"target_format": "xlsx"}
    res = client.post("/api/docs/convert", files=files, data=data, headers=auth_headers)
    assert res.status_code == 200
    assert "spreadsheetml.sheet" in res.headers["content-type"]
    assert len(res.content) > 1000

def test_universal_converter_txt_to_pptx(auth_headers):
    sample_text = b"Cloud Computing Overview\n\nIaaS vs PaaS vs SaaS\nVirtualization Mechanics\nServerless Functions"
    files = {"file": ("presentation_notes.txt", sample_text, "text/plain")}
    data = {"target_format": "pptx"}
    res = client.post("/api/docs/convert", files=files, data=data, headers=auth_headers)
    assert res.status_code == 200
    assert "presentationml.presentation" in res.headers["content-type"]
    assert len(res.content) > 1000

def test_code_runner_python(auth_headers):
    payload = {
        "language": "python",
        "code": "print('Hello B.Tech Engineers!')\na = 15 + 27\nprint('Computed:', a)",
        "stdin": ""
    }
    res = client.post("/api/code/run", json=payload, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["exit_code"] == 0
    assert "Hello B.Tech Engineers!" in data["stdout"]
    assert "Computed: 42" in data["stdout"]

def test_code_runner_sql(auth_headers):
    payload = {
        "language": "sql",
        "code": "CREATE TABLE Students (id INT, name TEXT, gpa REAL); INSERT INTO Students VALUES (1, 'Alex', 9.2); SELECT name, gpa FROM Students;",
        "stdin": ""
    }
    res = client.post("/api/code/run", json=payload, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["exit_code"] == 0
    assert "Alex" in data["stdout"]
    assert "9.2" in data["stdout"]

def test_code_templates(auth_headers):
    res = client.get("/api/code/templates", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert "python" in data
    assert "cpp" in data
    assert "sql" in data
    assert len(data["python"]) >= 1

def test_code_ai_review(auth_headers):
    payload = {
        "language": "python",
        "code": "def binary_search(arr, x):\n    l, r = 0, len(arr)-1\n    while l <= r:\n        mid = (l+r)//2\n        if arr[mid] == x: return mid\n        elif arr[mid] < x: l = mid+1\n        else: r = mid-1\n    return -1",
        "prompt": "Analyze time complexity"
    }
    res = client.post("/api/code/ai-review", json=payload, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert "review" in data
    assert len(data["review"]) > 50
