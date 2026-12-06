def test_create_symptom(client):
    response = client.post(
        "/api/symptoms",
        json={
            "patient_id": "P001",
            "symptom_description": "Headache",
            "severity": 6,
            "timestamp": "2026-12-01T09:00:00Z"
        }
    )

    assert response.status_code == 201

    data = response.json()
    assert data["patient_id"] == "P001"
    assert data["symptom_description"] == "Headache"
    assert data["severity"] == 6


def test_reject_empty_description(client):
    response = client.post(
        "/api/symptoms",
        json={
            "patient_id": "P001",
            "symptom_description": "",
            "severity": 5
        }
    )

    assert response.status_code == 422


def test_reject_invalid_severity(client):
    response = client.post(
        "/api/symptoms",
        json={
            "patient_id": "P001",
            "symptom_description": "Stomach pain",
            "severity": 11
        }
    )

    assert response.status_code == 422


def test_retrieve_symptoms_in_timestamp_order(client):
    entries = [
        {
            "patient_id": "P001",
            "symptom_description": "Fatigue",
            "severity": 3,
            "timestamp": "2026-12-03T08:00:00Z"
        },
        {
            "patient_id": "P001",
            "symptom_description": "Headache",
            "severity": 6,
            "timestamp": "2026-12-01T09:00:00Z"
        },
        {
            "patient_id": "P001",
            "symptom_description": "Mild fever",
            "severity": 4,
            "timestamp": "2026-12-02T10:00:00Z"
        }
    ]

    for entry in entries:
        response = client.post("/api/symptoms", json=entry)
        assert response.status_code == 201

    response = client.get("/api/symptoms/P001")

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 3

    timestamps = [entry["timestamp"] for entry in data]

    assert timestamps == sorted(timestamps)


def test_retrieve_only_requested_patient(client):
    client.post(
        "/api/symptoms",
        json={
            "patient_id": "P001",
            "symptom_description": "Headache",
            "severity": 6
        }
    )

    client.post(
        "/api/symptoms",
        json={
            "patient_id": "P002",
            "symptom_description": "Fever",
            "severity": 4
        }
    )

    response = client.get("/api/symptoms/P001")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["patient_id"] == "P001"


def test_daily_average_analytics(client):
    entries = [
        {
            "patient_id": "P001",
            "symptom_description": "Headache",
            "severity": 6,
            "timestamp": "2026-12-01T09:00:00Z"
        },
        {
            "patient_id": "P001",
            "symptom_description": "Mild fever",
            "severity": 4,
            "timestamp": "2026-12-01T15:00:00Z"
        },
        {
            "patient_id": "P001",
            "symptom_description": "Body pain",
            "severity": 8,
            "timestamp": "2026-12-02T11:00:00Z"
        }
    ]

    for entry in entries:
        response = client.post("/api/symptoms", json=entry)
        assert response.status_code == 201

    response = client.get("/api/symptoms/P001/analytics")

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert data[0]["date"] == "2026-12-01"
    assert data[0]["average_severity"] == 5.0
    assert data[1]["date"] == "2026-12-02"
    assert data[1]["average_severity"] == 8.0