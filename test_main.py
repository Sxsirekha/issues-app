from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_create_issue():
    response = client.post("/issues", json={
        "title": "Test from pytest",
        "priority": "High",
        "status": "Open"
    })
    assert response.status_code == 201
    assert response.json()["title"] == "Test from pytest"

def test_blank_title_rejected():
    response = client.post("/issues", json={
        "title": "   ",
        "priority": "High",
        "status": "Open"
    })
    assert response.status_code == 422

def test_missing_id_returns_404():
    response = client.get("/issues/999999")
    assert response.status_code == 404

def test_filter_by_status():
    client.post("/issues", json={
        "title": "Filter test",
        "priority": "Low",
        "status": "Open"
    })
    response = client.get("/issues?status=Open")
    assert response.status_code == 200
    data = response.json()
    assert all(item["status"] == "Open" for item in data)