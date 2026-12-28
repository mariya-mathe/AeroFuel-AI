from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_estimate_rejects_invalid_distance():
    response = client.post("/api/v1/fuel/estimate", json={
        "aircraft": "A320",
        "distance_km": 0,
        "mass_kg": 60000,
        "tas_kt": 250,
        "altitude_ft": 30000
    })
    assert response.status_code == 422
