# HealthTrack Narrated Demonstration

**Target duration:** about 7–8 minutes (maximum 10 minutes).

**Recording checklist:** Enable the webcam, keep the application and narration legible, and check that the exported video is under 250 MB. Do not show personal or real patient information. The local sample patient ID and symptom entries are fictional.

## Sequence and narration

### 0:00–0:45 — Introduction and problem

“Hello, this is HealthTrack, a patient symptom tracker. Patients can find it difficult to keep a clear history of symptoms over time. HealthTrack provides a simple way to record symptoms with a severity and timestamp, then review those records in chronological order. It is for recording and monitoring only; it does not diagnose or provide medical advice.”

### 0:45–1:20 — Solution and technology

“The frontend is built with React 19 and Vite, and Recharts visualizes daily averages. The backend is a Python 3.12 FastAPI service. Pydantic validates requests, SQLAlchemy accesses a local SQLite database, and Pytest verifies the API. The frontend and backend communicate through JSON over HTTP.”

### 1:20–2:10 — Patient selection and history

Show the dashboard with a sample patient ID, such as P001. Click **Load**, then point out the ordered symptom history, entry count, average severity, number of recorded days, and recent daily-average chart.

“The patient ID is used to scope retrieval. The history is sorted oldest to newest, and the most recent record appears at the bottom. Loading an unknown ID shows an empty state rather than another patient's records.”

If desired, change the ID to an unused sample such as P-DEMO-2, load its empty state, then return to P001 and load again.

### 2:10–3:10 — Create a symptom

Enter a fictional description, choose a severity, set a date/time, and click **Save symptom entry**.

“A new record includes the selected patient, description, severity from one to ten, and event time. The dashboard reloads the current patient's information after the API confirms the save.”

Point out the success message, new count/average, chart refresh, and new entry at the bottom of the table.

### 3:10–3:50 — Validation

Try submitting a whitespace-only description, then explain that the frontend rejects it. For API validation, use Swagger at `/docs` or show a prepared request with severity 11 and explain that the API responds with HTTP 422. Avoid saving invalid test data.

“Validation is enforced both in the interface and by the backend, so direct API requests are checked too. Severity values one and ten are valid boundary values.”

### 3:50–4:40 — Analytics

Point to the chart and its “Last 30 days” label.

“The backend selects records in the 30-day UTC date window, groups them by UTC date, and calculates the arithmetic mean severity for each day. The chart displays those descriptive averages; it does not predict or interpret a medical condition.”

### 4:40–6:30 — Code walkthrough (1–2 minutes)

Show `backend/app/schemas.py` and briefly describe required fields, severity validation, whitespace checks, and UTC normalization. Show `backend/app/routers/symptoms.py` to point out the create/history/analytics routes and chronological ordering. Then show `frontend/src/App.jsx` to explain loading API data, patient-scoped display, submission, and the chart.

“The backend tests use a separate in-memory SQLite database, so they do not change the local demonstration records.”

### 6:30–7:10 — Automated checks and AI disclosure

Show or summarize the actual output of `python -m pytest -v`, `npm run lint`, and `npm run build`.

“AI assistance, including ChatGPT, was used for planning, implementation and code suggestions, debugging, and documentation. The changes were reviewed and the automated checks were run; not every line was independently written or manually tested.”

### 7:10–7:30 — Closing

“This completes the HealthTrack demonstration. The application records and presents symptom history, while diagnosis and treatment decisions remain with qualified healthcare professionals.”

## Before recording

1. Start the backend and frontend using the PowerShell steps in the root README.
2. Confirm that at least five fictional records for one patient have distinct timestamps.
3. Keep the browser at the dashboard and close unrelated windows or tabs.
4. Enable the webcam and microphone, make a short test recording, and confirm the final video is no longer than 10 minutes or larger than 250 MB.
5. Record and submit the actual video yourself; this script does not claim that a video has been recorded or submitted.
