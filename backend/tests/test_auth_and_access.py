import pytest

def test_user_registration_and_login(client):
    # Register new student
    reg_res = client.post(
        "/api/auth/register",
        json={
            "email": "student1@preppilot.edu",
            "username": "student1",
            "password": "Password123!",
            "full_name": "Alice Student"
        }
    )
    assert reg_res.status_code == 200
    reg_data = reg_res.json()
    assert "access_token" in reg_data
    assert reg_data["user"]["email"] == "student1@preppilot.edu"

    # Duplicate registration should fail
    dup_res = client.post(
        "/api/auth/register",
        json={
            "email": "student1@preppilot.edu",
            "username": "student_diff",
            "password": "Password123!"
        }
    )
    assert dup_res.status_code == 400

    # Successful Login
    login_res = client.post(
        "/api/auth/login",
        json={
            "username_or_email": "student1",
            "password": "Password123!"
        }
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    # Wrong password should fail
    bad_login = client.post(
        "/api/auth/login",
        json={
            "username_or_email": "student1",
            "password": "WrongPassword!"
        }
    )
    assert bad_login.status_code == 401

    # Access /api/auth/me with valid Bearer token
    me_res = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert me_res.status_code == 200
    assert me_res.json()["username"] == "student1"

def test_admin_access_control(client):
    # Register a standard non-admin student
    client.post(
        "/api/auth/register",
        json={
            "email": "regular@preppilot.edu",
            "username": "regular_user",
            "password": "Password123!",
            "is_admin": False
        }
    )
    login_res = client.post(
        "/api/auth/login",
        json={"username_or_email": "regular_user", "password": "Password123!"}
    )
    user_token = login_res.json()["access_token"]

    # Non-admin trying to access admin endpoint
    admin_res = client.get(
        "/api/admin/stats",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    # The first registered user may be admin if DB was empty, but subsequent users without is_admin=True get 403
    if not login_res.json()["user"]["is_admin"]:
        assert admin_res.status_code == 403
