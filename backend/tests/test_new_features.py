import pytest
from datetime import datetime, timedelta

def get_auth_token(client, username="aiml_student", email="aiml@preppilot.edu"):
    client.post(
        "/api/auth/register",
        json={"email": email, "username": username, "password": "Password123!"}
    )
    res = client.post(
        "/api/auth/login",
        json={"username_or_email": username, "password": "Password123!"}
    )
    return res.json()["access_token"]

def test_career_hackathons_and_certifications(client):
    token = get_auth_token(client, "career_tester", "career@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Seed curated AIML recommendations
    seed_res = client.post("/api/career/seed-recommendations", headers=headers)
    assert seed_res.status_code == 200
    items = seed_res.json()
    assert len(items) >= 4
    assert any("Smart India Hackathon" in i["title"] for i in items)
    assert any("AWS Certified Machine Learning" in i["title"] for i in items)

    # 2. Add custom hackathon
    create_res = client.post(
        "/api/career",
        headers=headers,
        json={
            "item_type": "hackathon",
            "title": "HackAI 2026",
            "organizer": "Tech Innovation Council",
            "url": "https://hackai.io",
            "status": "registered",
            "resume_weight": "High Impact",
            "skills_acquired": "PyTorch, FastAPI, Next.js, Transformers",
            "notes": "Building multimodal agent for healthcare diagnostic assistance."
        }
    )
    assert create_res.status_code == 200
    created = create_res.json()
    assert created["title"] == "HackAI 2026"
    assert created["status"] == "registered"
    assert created["resume_weight"] == "High Impact"
    item_id = created["id"]

    # 3. Update status (e.g., student won 1st prize!)
    update_res = client.patch(
        f"/api/career/{item_id}",
        headers=headers,
        json={"status": "won", "notes": "Won 1st Runner Up! Project featured on college magazine."}
    )
    assert update_res.status_code == 200
    assert update_res.json()["status"] == "won"

    # 4. Filter by type
    hacks_res = client.get("/api/career?item_type=hackathon", headers=headers)
    assert hacks_res.status_code == 200
    assert all(i["item_type"] == "hackathon" for i in hacks_res.json())

def test_timetable_slots_and_schedule(client):
    token = get_auth_token(client, "timetable_tester", "tt@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Seed B.Tech AIML schedule
    seed_res = client.post("/api/timetable/seed-sample", headers=headers)
    assert seed_res.status_code == 200

    # 2. Fetch Monday schedule
    mon_res = client.get("/api/timetable?day_of_week=Monday", headers=headers)
    assert mon_res.status_code == 200
    slots = mon_res.json()
    assert len(slots) >= 1
    assert any("Deep Learning" in s["subject_name"] or "Machine Learning" in s["subject_name"] for s in slots)

    # 3. Add personal lab slot
    add_res = client.post(
        "/api/timetable",
        headers=headers,
        json={
            "day_of_week": "Friday",
            "start_time": "16:00",
            "end_time": "18:00",
            "subject_name": "Autonomous Robotics Lab",
            "room_number": "Robotics Center 102",
            "teacher_name": "Dr. Sen",
            "is_lab": True
        }
    )
    assert add_res.status_code == 200
    assert add_res.json()["is_lab"] is True

def test_document_vault_folders(client):
    token = get_auth_token(client, "vault_tester", "vault@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Get auto-created starter folders
    f_res = client.get("/api/folders", headers=headers)
    assert f_res.status_code == 200
    folders = f_res.json()
    assert len(folders) >= 3

    # 2. Create custom folder
    create_f = client.post(
        "/api/folders",
        headers=headers,
        json={
            "name": "Generative AI & LLMs",
            "color": "#8b5cf6",
            "description": "Transformers, attention mechanisms, and fine-tuning notes"
        }
    )
    assert create_f.status_code == 200
    assert create_f.json()["name"] == "Generative AI & LLMs"

def test_general_chatbot_copilot(client):
    token = get_auth_token(client, "chat_tester", "chat@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # Test hackathon brainstorming query
    res = client.post(
        "/api/tutor/chat",
        headers=headers,
        json={
            "prompt": "Suggest 3 winning hackathon ideas for a B.Tech 2nd year AIML team",
            "mode": "hackathon_brainstorm",
            "history": []
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert len(data["reply"]) > 50
    assert "model_used" in data
    assert len(data["suggestions"]) >= 1

def test_user_gemini_api_key_update(client):
    token = get_auth_token(client, "key_tester", "key@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # Update personal Gemini key
    key_res = client.post(
        "/api/tutor/api-key",
        headers=headers,
        json={"gemini_api_key": "AIzaSyFakeKeyForTest123456789"}
    )
    assert key_res.status_code == 200
    assert key_res.json()["has_key"] is True

    # Check status
    status_res = client.get("/api/tutor/api-key-status", headers=headers)
    assert status_res.status_code == 200
    assert status_res.json()["has_personal_gemini_key"] is True
