import pytest

def get_auth_token(client, username="quiz_user", email="quiz@preppilot.edu"):
    client.post(
        "/api/auth/register",
        json={"email": email, "username": username, "password": "Password123!"}
    )
    res = client.post(
        "/api/auth/login",
        json={"username_or_email": username, "password": "Password123!"}
    )
    return res.json()["access_token"]

def test_quiz_generation_submission_and_scoring(client):
    token = get_auth_token(client, "student_tester", "tester@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Generate Quiz
    gen_res = client.post(
        "/api/quizzes/generate",
        headers=headers,
        json={
            "topic": "Binary Search Trees",
            "question_count": 3,
            "difficulty": "medium"
        }
    )
    assert gen_res.status_code == 200
    quiz_data = gen_res.json()
    attempt_id = quiz_data["id"]
    questions = quiz_data["questions"]
    assert len(questions) == 3

    # Check that answers are hidden in outgoing questions
    for q in questions:
        assert "option_a" in q
        assert "option_b" in q
        assert "option_c" in q
        assert "option_d" in q
        assert "correct_option" not in q
        assert "explanation" not in q

    # 2. Submit Answers
    answers_payload = [
        {"question_id": questions[0]["id"], "selected_option": "B"},
        {"question_id": questions[1]["id"], "selected_option": "B"},
        {"question_id": questions[2]["id"], "selected_option": "D"}, # deliberately wrong
    ]

    sub_res = client.post(
        f"/api/quizzes/{attempt_id}/submit",
        headers=headers,
        json={"answers": answers_payload}
    )
    assert sub_res.status_code == 200
    result = sub_res.json()
    assert result["total_questions"] == 3
    assert result["correct_answers"] >= 1
    assert "feedback" in result
    assert len(result["feedback"]) == 3
    # Check that feedback includes explanations and correct options
    assert result["feedback"][0]["explanation"] != ""
    assert result["feedback"][0]["correct_option"] in ["A", "B", "C", "D"]

    # 3. Verify Quiz History
    hist_res = client.get("/api/quizzes/history", headers=headers)
    assert hist_res.status_code == 200
    history = hist_res.json()
    assert len(history) >= 1
    assert history[0]["id"] == attempt_id

def test_analytics_derivation_from_stored_attempts(client):
    token = get_auth_token(client, "analytics_student", "analytics@preppilot.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # Take a quiz in "Sorting Algorithms" and answer with 100%
    gen_res = client.post(
        "/api/quizzes/generate",
        headers=headers,
        json={"topic": "Sorting Algorithms", "question_count": 2, "difficulty": "easy"}
    )
    attempt_id = gen_res.json()["id"]
    questions = gen_res.json()["questions"]

    # Submit answers
    client.post(
        f"/api/quizzes/{attempt_id}/submit",
        headers=headers,
        json={
            "answers": [
                {"question_id": questions[0]["id"], "selected_option": "B"},
                {"question_id": questions[1]["id"], "selected_option": "C"}
            ]
        }
    )

    # Check analytics endpoint
    dash_res = client.get("/api/analytics/dashboard", headers=headers)
    assert dash_res.status_code == 200
    analytics = dash_res.json()

    assert analytics["total_quizzes_taken"] >= 1
    assert analytics["total_questions_answered"] >= 2
    assert "overall_accuracy" in analytics
    assert isinstance(analytics["recent_attempts"], list)
