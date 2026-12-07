import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

function getCurrentLocalDateTime() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

function formatDateTime(value) {
  if (!value) return "—";

  const hasTimezone = /([zZ]|[+-]\d{2}:\d{2})$/.test(value);
  const date = new Date(hasTimezone ? value : `${value}Z`);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString();
}

function getErrorMessage(data) {
  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (Array.isArray(data?.detail)) {
    return data.detail.map((item) => item.msg).join(", ");
  }

  return "Something went wrong. Please try again.";
}

function App() {
  const [patientInput, setPatientInput] = useState("P001");
  const [patientId, setPatientId] = useState("P001");

  const [symptoms, setSymptoms] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [reloadToken, setReloadToken] = useState(0);

  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("5");
  const [timestamp, setTimestamp] = useState(getCurrentLocalDateTime);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Initial load and patient changes.
  // State updates happen after the asynchronous API requests complete.
  useEffect(() => {
    let cancelled = false;

    async function fetchPatientData() {
      setLoading(true);
      setError("");

      try {
        const [symptomResponse, analyticsResponse] = await Promise.all([
          fetch(
            `${API_BASE_URL}/api/symptoms/${encodeURIComponent(patientId)}`
          ),
          fetch(
            `${API_BASE_URL}/api/symptoms/${encodeURIComponent(patientId)}/analytics`
          ),
        ]);

        if (!symptomResponse.ok || !analyticsResponse.ok) {
          throw new Error("Unable to load patient information.");
        }

        const symptomData = await symptomResponse.json();
        const analyticsData = await analyticsResponse.json();

        if (!cancelled) {
          setSymptoms(symptomData);
          setAnalytics(analyticsData);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof TypeError
              ? "Cannot connect to the server. Check that the backend is running."
              : err.message
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchPatientData();

    return () => {
      cancelled = true;
    };
  }, [patientId, reloadToken]);

  function handlePatientSearch(event) {
    event.preventDefault();

    const cleanId = patientInput.trim();

    if (!cleanId) {
      setError("Please enter a valid patient ID.");
      return;
    }

    setError("");
    setSuccess("");

    if (cleanId === patientId) {
      setReloadToken((token) => token + 1);
    } else {
      setSymptoms([]);
      setAnalytics([]);
      setPatientId(cleanId);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanDescription = description.trim();
    const numericSeverity = Number(severity);

    if (!cleanDescription) {
      setError("Please enter a symptom description.");
      return;
    }

    if (
      !Number.isInteger(numericSeverity) ||
      numericSeverity < 1 ||
      numericSeverity > 10
    ) {
      setError("Severity must be a whole number between 1 and 10.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/symptoms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patient_id: patientId,
          symptom_description: cleanDescription,
          severity: numericSeverity,
          timestamp: new Date(timestamp).toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      setDescription("");
      setSeverity("5");
      setTimestamp(getCurrentLocalDateTime());
      setSuccess("Symptom entry saved successfully.");
      setReloadToken((token) => token + 1);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to the server. Please try again."
          : err.message
      );
    } finally {
      setSubmitting(false);
    }
  }

  const averageSeverity =
    symptoms.length > 0
      ? (
          symptoms.reduce((total, item) => total + item.severity, 0) /
          symptoms.length
        ).toFixed(1)
      : "—";

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">H</div>
          <div>
            <h1>HealthTrack</h1>
            <span>Patient Symptom Tracker</span>
          </div>
        </div>

        <div className="system-status">
          <span className="status-dot"></span>
          Local tracking system
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">PATIENT HEALTH OVERVIEW</p>
            <h2>Symptom Dashboard</h2>
            <p className="section-description">
              Record, review and monitor patient symptom history.
            </p>
          </div>

          <form className="patient-search" onSubmit={handlePatientSearch}>
            <label htmlFor="patientId">Patient ID</label>
            <div className="search-controls">
              <input
                id="patientId"
                value={patientInput}
                onChange={(event) => setPatientInput(event.target.value)}
                maxLength={100}
                placeholder="Enter patient ID"
              />
              <button type="submit" className="secondary-button">
                Load
              </button>
            </div>
          </form>
        </section>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <section className="stats-grid">
          <article className="stat-card">
            <span className="stat-label">Total symptom entries</span>
            <strong>{symptoms.length}</strong>
            <span className="stat-caption">For {patientId}</span>
          </article>

          <article className="stat-card">
            <span className="stat-label">Average severity</span>
            <strong>{averageSeverity}</strong>
            <span className="stat-caption">Scale of 1–10</span>
          </article>

          <article className="stat-card">
            <span className="stat-label">Recorded days</span>
            <strong>{analytics.length}</strong>
            <span className="stat-caption">Within the last 30 days</span>
          </article>
        </section>

        <section className="content-grid">
          <article className="panel form-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">NEW RECORD</p>
                <h3>Log a symptom</h3>
              </div>
              <span className="panel-icon">+</span>
            </div>

            <form onSubmit={handleSubmit} className="symptom-form">
              <div className="form-field">
                <label htmlFor="description">Symptom description</label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe the symptom..."
                  maxLength={500}
                  rows={4}
                  required
                />
                <span className="field-hint">
                  {description.length}/500 characters
                </span>
              </div>

              <div className="form-field">
                <label htmlFor="severity">
                  Severity <span className="range-value">{severity}/10</span>
                </label>
                <input
                  id="severity"
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={severity}
                  onChange={(event) => setSeverity(event.target.value)}
                />
                <div className="range-labels">
                  <span>1 · Mild</span>
                  <span>10 · Severe</span>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="timestamp">Date and time</label>
                <input
                  id="timestamp"
                  type="datetime-local"
                  value={timestamp}
                  onChange={(event) => setTimestamp(event.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="primary-button"
                disabled={submitting}
              >
                {submitting ? "Saving entry..." : "Save symptom entry"}
              </button>
            </form>
          </article>

          <article className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">SYMPTOM TRENDS</p>
                <h3>Average daily severity</h3>
              </div>
              <span className="chart-period">Last 30 days</span>
            </div>

            {loading ? (
              <div className="chart-empty">Loading analytics...</div>
            ) : analytics.length === 0 ? (
              <div className="chart-empty">
                No symptom data available for the last 30 days.
              </div>
            ) : (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={analytics}
                    margin={{ top: 12, right: 12, left: -18, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) =>
                        new Date(`${value}T00:00:00`).toLocaleDateString(
                          undefined,
                          { day: "numeric", month: "short" }
                        )
                      }
                    />
                    <YAxis
                      domain={[0, 10]}
                      ticks={[0, 2, 4, 6, 8, 10]}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(value) => [
                        Number(value).toFixed(2),
                        "Average severity",
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="average_severity"
                      stroke="#287c73"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#287c73" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            <p className="chart-note">
              Daily averages are calculated from recorded symptom severity
              values.
            </p>
          </article>
        </section>

        <section className="panel history-panel">
          <div className="panel-heading history-heading">
            <div>
              <p className="eyebrow">PATIENT RECORDS</p>
              <h3>Symptom history</h3>
              <p className="section-description">
                Entries are displayed from oldest to newest.
              </p>
            </div>
            <span className="record-count">
              {symptoms.length} records
            </span>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Symptom description</th>
                  <th>Severity</th>
                  <th>Date and time</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="empty-row">
                      Loading symptom history...
                    </td>
                  </tr>
                ) : symptoms.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="empty-row">
                      No symptom entries found for this patient.
                    </td>
                  </tr>
                ) : (
                  symptoms.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="symptom-name">
                        {item.symptom_description}
                      </td>
                      <td>
                        <span className="severity-badge">
                          {item.severity}/10
                        </span>
                      </td>
                      <td>{formatDateTime(item.timestamp)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="table-note">
            The latest symptom entry appears at the bottom of the table.
          </p>
        </section>

        <footer className="footer">
          <span>HealthTrack · Patient Symptom Tracker</span>
          <span>For symptom recording and monitoring only</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
