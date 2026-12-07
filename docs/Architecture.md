# HealthTrack Architecture

## Components

- **React frontend:** Collects a patient ID and symptom details, calls the JSON API, and displays history, summary values, loading/error/empty states, and a Recharts daily-average line chart.
- **FastAPI backend:** Exposes health, creation, history, and analytics endpoints. CORS permits the local Vite development origins.
- **Pydantic schemas:** Validate required fields and severity bounds, trim text, and normalize timestamps to UTC.
- **SQLAlchemy ORM:** Maps symptom records to the `symptom_logs` table and manages database sessions.
- **SQLite:** Stores the local symptom history in `backend/healthtrack.db` when the backend is started from `backend/`.

## Request and data flows

```mermaid
flowchart LR
    User --> React[React dashboard]
    React -->|JSON over HTTP| API[FastAPI]
    API -->|Validate request| Schema[Pydantic schemas]
    API --> ORM[SQLAlchemy ORM]
    ORM --> DB[(SQLite symptom_logs)]
    DB --> ORM
    ORM --> API
    API -->|JSON response| React
    React -->|Render history and analytics| User
```

### Creating a symptom

1. The dashboard validates required form fields and sends `POST /api/symptoms`.
2. FastAPI parses the body as `SymptomCreate`; invalid fields receive HTTP `422`.
3. The schema trims text, enforces severity 1–10, and interprets naive timestamps as UTC or converts timezone-aware timestamps to UTC.
4. The route creates a SQLAlchemy `SymptomLog`, commits it to SQLite, and returns the created record with HTTP `201`.
5. After success, the frontend reloads the selected patient's history and analytics.

### Retrieving patient history

1. The frontend requests `GET /api/symptoms/{patient_id}`.
2. The route trims and checks the patient ID, filters rows to that ID, and orders them by timestamp ascending.
3. The frontend renders the returned entries in chronological order. Changing patients cancels the previous view's pending effect and clears its displayed records before the new request completes.

### Daily analytics

`GET /api/symptoms/{patient_id}/analytics` selects the patient's records from midnight UTC 29 days before today through the current time. The route groups rows by UTC calendar date, calculates the arithmetic mean severity for each populated day, and rounds each result to two decimal places. The frontend plots those averages; it does not infer a diagnosis or trend prediction.

## Error handling

- Pydantic validation failures return `422`; a blank ID in a history or analytics path returns `400`.
- Frontend checks API response status, displays server validation messages where available, and shows a connection message for network failures.
- A cancelled or superseded patient-loading effect does not update the current view.
- The database session dependency closes its session after each request.

## Testing strategy

Pytest uses FastAPI `TestClient` with a separate in-memory SQLite database and dependency override, so tests do not alter the local demonstration database. Tests cover record creation, invalid input, severity boundaries, timestamp ordering and normalization, patient filtering, and daily analytics.
