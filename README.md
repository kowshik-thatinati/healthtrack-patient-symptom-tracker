# HealthTrack – Patient Symptom Tracker

HealthTrack is a small full-stack application for recording and reviewing patient-reported symptoms over time. It is intended for record keeping and symptom monitoring only; it does not diagnose conditions or provide medical advice.

## Problem statement

Patients may find it difficult to keep a consistent, chronological record of symptoms and communicate changes clearly to a healthcare provider. HealthTrack provides a simple place to record descriptions, severity, and timestamps, then review the history and daily severity averages.

## Proposed solution and objectives

The application associates symptom entries with a patient ID and provides a chronological history plus a 30-day daily-average view. Its objectives are to:

- Make symptom records straightforward to enter and retrieve.
- Validate descriptions, severity, patient IDs, and timestamps.
- Present a patient's history in timestamp order.
- Summarize recent severity without attempting to interpret or diagnose it.

## Features

- Record patient ID, symptom description, severity (1–10), and date/time.
- Retrieve symptom history for one patient, oldest first.
- Display total entries, average recorded severity, and days with recent records.
- Plot daily average severity over the last 30 UTC calendar days.
- Show loading, empty, success, and error states.
- Keep each patient's data separate in API queries.

## Technology stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, JavaScript, Vite, HTML, CSS |
| Visualization | Recharts |
| Backend | Python 3.12, FastAPI, Pydantic |
| Persistence | SQLite through SQLAlchemy |
| Automated tests | Pytest, FastAPI TestClient, HTTPX |

## Demo Videos

### 1. Short Application Demonstration
Demonstrates the main HealthTrack application functionality.

### 2. Full Technical Screen-Share Demonstration
Covers the application requirements, API functionality, input validation, error handling, testing, and code walkthrough.

[Watch Full Technical Demonstration](https://youtu.be/V3LC6EDvL7U)


## Architecture

The React application calls the FastAPI JSON API. FastAPI validates request data with Pydantic, uses SQLAlchemy to access SQLite, and returns symptom records or daily aggregates. See [docs/Architecture.md](docs/Architecture.md) for request flows and the architecture diagram.

## Project structure

```text
healthtrack/
├── backend/
│   ├── app/
│   │   ├── routers/symptoms.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── tests/
│   │   ├── conftest.py
│   │   └── test_symptoms.py
│   └── requirements.txt
├── docs/
│   ├── Architecture.md
│   ├── Demo_Script.md
│   └── Development_Log.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── package-lock.json
├── .gitignore
└── README.md
```

The local SQLite database is created as `backend/healthtrack.db` when the backend is started from the `backend` directory. Database files and generated output are excluded from Git.

## Database model

The `symptom_logs` table contains:

| Field | Type | Purpose |
| --- | --- | --- |
| `id` | Integer, primary key | Unique entry identifier |
| `patient_id` | String (up to 100 characters) | Patient identifier used to retrieve entries |
| `symptom_description` | String (up to 500 characters) | Patient-reported symptom |
| `severity` | Integer | Severity from 1 through 10 |
| `timestamp` | Date/time | Event time, normalized and stored as UTC |

The database has no patient account table: patient IDs are labels for grouping records, not authentication credentials.

## API

The interactive API reference is available at `http://127.0.0.1:8000/docs` while the backend is running.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | API status message |
| `GET` | `/health` | Health check |
| `POST` | `/api/symptoms` | Create one symptom record; returns `201` |
| `GET` | `/api/symptoms/{patient_id}` | Get that patient's entries in ascending timestamp order |
| `GET` | `/api/symptoms/{patient_id}/analytics` | Get daily average severity for the last 30 UTC calendar days |

### Example request and response

PowerShell request:

```powershell
$body = @{
    patient_id = "P001"
    symptom_description = "Headache"
    severity = 6
    timestamp = "2026-12-07T08:30:00Z"
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri "http://127.0.0.1:8000/api/symptoms" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body
```

Example response:

```json
{
  "id": 1,
  "patient_id": "P001",
  "symptom_description": "Headache",
  "severity": 6,
  "timestamp": "2026-12-07T08:30:00"
}
```

Read a patient's history and analytics:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/symptoms/P001"
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/symptoms/P001/analytics"
```

### Validation and analytics

- Patient ID is required, trimmed, and limited to 100 characters.
- Description is required, trimmed, and limited to 500 characters; whitespace-only descriptions are rejected.
- Severity must be an integer from 1 through 10.
- Timestamp is optional. If omitted, the API uses the current UTC time. Timestamps without a timezone are treated as UTC; timezone-aware values are converted to UTC.
- Invalid request data returns HTTP `422`. A blank patient ID in a history/analytics URL returns HTTP `400`.
- Analytics include timestamps from midnight UTC 29 days before today through the current time. Records are grouped by UTC date; each date's arithmetic mean severity is rounded to two decimal places. Dates without records are omitted.

## Installation prerequisites

- Windows PowerShell.
- Python 3.12.
- Node.js 22.12 or newer and npm.
- Git (optional, for cloning and version control).

## Setup and run

Open two PowerShell terminals from the project root.

### Backend terminal

```powershell
Set-Location .\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If PowerShell blocks activation, allow it for the current terminal only and activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

The API is at `http://127.0.0.1:8000`; its Swagger UI is at `http://127.0.0.1:8000/docs`.

### Frontend terminal

```powershell
Set-Location .\frontend
npm ci
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The frontend calls the API at `http://127.0.0.1:8000`.

## Tests and quality checks

Run backend tests from the project root:

```powershell
Set-Location .\backend
python -m pytest -v
```

Run frontend lint and production build:

```powershell
Set-Location .\frontend
npm run lint
npm run build
```

Backend tests use a separate in-memory SQLite database and do not alter the local demo database.

## Demonstration data

The committed project intentionally does not include a database. Start the backend, then this PowerShell snippet adds five P001 examples with distinct timestamps. Each run generates new timestamps; it does not delete or overwrite existing records.

```powershell
$descriptions = @("Headache", "Mild fever", "Body pain", "Fatigue", "Stomach pain")
$severities = @(6, 4, 7, 3, 8)

for ($i = 0; $i -lt $descriptions.Count; $i++) {
    $body = @{
        patient_id = "P001"
        symptom_description = $descriptions[$i]
        severity = $severities[$i]
        timestamp = (Get-Date).ToUniversalTime().AddDays(-($descriptions.Count - $i - 1)).ToString("o")
    } | ConvertTo-Json

    Invoke-RestMethod `
        -Uri "http://127.0.0.1:8000/api/symptoms" `
        -Method Post `
        -ContentType "application/json" `
        -Body $body
}
```

Reload P001 in the dashboard to review the entries. To verify the current development database contents, retrieve `http://127.0.0.1:8000/api/symptoms/P001`; the API returns entries in ascending timestamp order. Do not commit the local `.db` file.

## Technical decisions

- SQLite keeps local development and demonstration setup lightweight.
- Pydantic validates and normalizes incoming records before persistence.
- SQLAlchemy provides the database model and session handling.
- UTC timestamps provide a consistent storage and analytics basis.
- Daily analytics are calculated from stored severity values and are descriptive only.
- Tests use an isolated in-memory database to protect development records.

## Known limitations

- There is no authentication or access control; patient IDs are not secure identities.
- Data is stored locally in SQLite; backup, multi-user access, and production deployment are outside this project's scope.
- Users can create and review records but cannot edit or delete them through the current API.
- Analytics use UTC dates and only include dates with recorded symptoms.
- The production bundle currently triggers Vite's advisory for a minified JavaScript chunk over 500 kB; the build succeeds.
- This tool is not a substitute for professional medical care and does not provide diagnosis or medical advice.

## AI usage disclosure

ChatGPT was used as an assistant for project planning and architecture guidance, code generation and implementation assistance, debugging, and documentation. Generated suggestions and changes were reviewed, commands were run, and automated checks were executed; this disclosure does not mean every line was independently written or manually tested.

## Development history

See [docs/Development_Log.md](docs/Development_Log.md) for dated project milestones. The architecture and short narrated demonstration outline are in [docs/Architecture.md](docs/Architecture.md) and [docs/Demo_Script.md](docs/Demo_Script.md).
