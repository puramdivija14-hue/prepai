from datetime import datetime, timedelta
import pytest

def get_auth_token(client, username="planner_user", email="planner@preppilot.edu"):
    client.post(
        "/api/auth/register",
        json={"email": email, "username": username, "password": "Password123!"}
    )
    res = client.post(
        "/api/auth/login",
        json={"username_or_email": username, "password": "Password123!"}
    )
    return res.json()["access_token"]

def test_exam_milestones_and_study_planner(client):
    token = get_auth_token(client, "plan_student", "plan@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Add Exam Date (e.g., 5 days in future)
    future_exam_date = (datetime.utcnow() + timedelta(days=5)).isoformat()
    exam_res = client.post(
        "/api/planner/exams",
        headers=headers,
        json={
            "subject_name": "Data Structures & Algorithms",
            "exam_date": future_exam_date,
            "target_score": 90.0,
            "notes": "Midterm Examination covering BST and Sorting"
        }
    )
    assert exam_res.status_code == 200
    exam_data = exam_res.json()
    assert exam_data["subject_name"] == "Data Structures & Algorithms"
    assert exam_data["days_remaining"] in [4, 5]

    # 2. Take a quiz and get low score to register a weak topic
    quiz_res = client.post(
        "/api/quizzes/generate",
        headers=headers,
        json={"topic": "Binary Search Trees", "question_count": 2, "difficulty": "medium"}
    )
    attempt_id = quiz_res.json()["id"]
    q_ids = [q["id"] for q in quiz_res.json()["questions"]]

    # Submit intentionally wrong answers to create low accuracy
    client.post(
        f"/api/quizzes/{attempt_id}/submit",
        headers=headers,
        json={"answers": [{"question_id": q_ids[0], "selected_option": "A"}, {"question_id": q_ids[1], "selected_option": "A"}]}
    )

    # 3. Generate Study Plan with 2.0 available hours per day
    plan_res = client.post(
        "/api/planner/generate",
        headers=headers,
        json={
            "available_hours_per_day": 2.0,
            "revision_goal": "Ace Data Structures Midterm"
        }
    )
    assert plan_res.status_code == 200
    tasks = plan_res.json()
    assert len(tasks) > 0

    # Ensure rule-based transparent reasoning is present
    has_rule_reason = any(t.get("rule_reason") for t in tasks)
    assert has_rule_reason is True

    # 4. Mark first task as completed
    first_task_id = tasks[0]["id"]
    patch_res = client.patch(
        f"/api/planner/tasks/{first_task_id}",
        headers=headers,
        json={"is_completed": True}
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["is_completed"] is True
    assert patch_res.json()["completed_at"] is not None
