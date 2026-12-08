import os
import pytest

def get_auth_token(client, username="tutor_user", email="tutor@preppilot.edu"):
    client.post(
        "/api/auth/register",
        json={"email": email, "username": username, "password": "Password123!"}
    )
    res = client.post(
        "/api/auth/login",
        json={"username_or_email": username, "password": "Password123!"}
    )
    return res.json()["access_token"]

def test_pdf_upload_and_extraction(client, sample_pdf_path):
    token = get_auth_token(client, "pdf_user", "pdf@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # Upload PDF
    with open(sample_pdf_path, "rb") as f:
        upload_res = client.post(
            "/api/materials/upload",
            headers=headers,
            data={"title": "DSA Core Notes"},
            files={"file": ("test_algorithms.pdf", f, "application/pdf")}
        )

    assert upload_res.status_code == 200
    mat = upload_res.json()
    assert mat["title"] == "DSA Core Notes"
    assert mat["page_count"] == 2
    assert mat["is_scanned_notice"] is False
    mat_id = mat["id"]

    # Verify text preview in details
    detail_res = client.get(f"/api/materials/{mat_id}", headers=headers)
    assert detail_res.status_code == 200
    assert "Binary Search Trees" in detail_res.json()["extracted_text_preview"]

def test_scanned_pdf_detection(client, scanned_pdf_path):
    token = get_auth_token(client, "scan_user", "scan@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    with open(scanned_pdf_path, "rb") as f:
        upload_res = client.post(
            "/api/materials/upload",
            headers=headers,
            data={"title": "Empty Scanned Sheet"},
            files={"file": ("scanned_doc.pdf", f, "application/pdf")}
        )
    assert upload_res.status_code == 200
    assert upload_res.json()["is_scanned_notice"] is True

def test_non_pdf_rejection(client):
    token = get_auth_token(client, "reject_user", "reject@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    upload_res = client.post(
        "/api/materials/upload",
        headers=headers,
        data={"title": "Bad File"},
        files={"file": ("notes.txt", b"Plain text file", "text/plain")}
    )
    assert upload_res.status_code == 400
    assert "Only PDF files are supported" in upload_res.json()["detail"]

def test_document_grounded_tutor_and_citations(client, sample_pdf_path):
    token = get_auth_token(client, "tutor_ask_user", "tutor_ask@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Upload DSA notes
    with open(sample_pdf_path, "rb") as f:
        client.post(
            "/api/materials/upload",
            headers=headers,
            data={"title": "DSA Master Notes"},
            files={"file": ("test_algorithms.pdf", f, "application/pdf")}
        )

    # 2. Ask supported question about BST search complexity
    ask_res = client.post(
        "/api/tutor/ask",
        headers=headers,
        json={"question": "What is the time complexity of searching in a balanced Binary Search Tree?"}
    )
    assert ask_res.status_code == 200
    data = ask_res.json()
    assert data["is_grounded"] is True
    assert len(data["sources"]) > 0
    # Ensure source reference retains document title and page number
    assert data["sources"][0]["document_name"] == "DSA Master Notes"
    assert data["sources"][0]["page_number"] in [1, 2]

def test_unsupported_question_rejection(client, sample_pdf_path):
    token = get_auth_token(client, "unsupported_user", "unsupported@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # Upload DSA notes
    with open(sample_pdf_path, "rb") as f:
        client.post(
            "/api/materials/upload",
            headers=headers,
            data={"title": "DSA Master Notes"},
            files={"file": ("test_algorithms.pdf", f, "application/pdf")}
        )

    # Ask an completely unrelated question not present in the notes
    ask_res = client.post(
        "/api/tutor/ask",
        headers=headers,
        json={"question": "What is the average rainfall in the Amazon rainforest during winter season?"}
    )
    assert ask_res.status_code == 200
    data = ask_res.json()
    assert data["is_grounded"] is False
    assert "not provide sufficient information" in data["answer"].lower()
    assert len(data["sources"]) == 0
