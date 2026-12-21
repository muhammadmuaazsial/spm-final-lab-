import React, { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { api } from "./api.js";

const categories = [
  "Classroom",
  "Laboratory",
  "Furniture",
  "Electricity",
  "Internet Connectivity",
];
const statuses = ["Pending", "In Progress", "Resolved"];

function homeFor(user) {
  return user?.role === "Administrator" ? "/admin" : "/student";
}

function Brand({ compact = false }) {
  return (
    <div className={`brand${compact ? " brand-compact" : ""}`}>
      <img src="/logo.png" alt="COMSATS University Islamabad logo" />
      <div>
        <strong>COMSATS University Islamabad</strong>
        <span>Sahiwal Campus</span>
      </div>
    </div>
  );
}

function PageFrame({ children, user, onLogout }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand-link" to={homeFor(user)} aria-label="Home">
          <Brand compact />
        </Link>
        <div className="header-account">
          <span>{user.name}</span>
          <button className="button button-outline button-small" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>
      <main className="page-content">{children}</main>
      <footer className="site-footer">
        COMSATS University Islamabad, Sahiwal Campus
      </footer>
    </div>
  );
}

function AuthLayout({ children, title, subtitle }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <Brand />
        <div className="auth-heading">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {children}
      </section>
      <p className="auth-campus">CUI Sahiwal · Campus Complaint Portal</p>
    </main>
  );
}

function Message({ children, type = "error" }) {
  return children ? <p className={`message message-${type}`} role="alert">{children}</p> : null;
}

function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ registrationNo: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onLogin(form);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to access the campus portal.">
      <form className="form-stack" onSubmit={submit}>
        <label>
          Registration number
          <input
            autoComplete="username"
            value={form.registrationNo}
            onChange={(event) => setForm({ ...form, registrationNo: event.target.value })}
            placeholder="FA23-BSE-026"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
        </label>
        <Message>{error}</Message>
        <button className="button button-primary button-full" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="auth-switch">
        Student account needed? <Link to="/register">Register here</Link>
      </p>
    </AuthLayout>
  );
}

function RegisterPage({ onRegister }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    registrationNo: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const { confirmPassword, ...registration } = form;
      await onRegister(registration);
      navigate("/student", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Student registration" subtitle="Create a student account for CUI Sahiwal.">
      <form className="form-stack" onSubmit={submit}>
        <label>
          Full name
          <input
            autoComplete="name"
            maxLength="100"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </label>
        <label>
          Registration number
          <input
            autoComplete="username"
            placeholder="FA23-BSE-026"
            value={form.registrationNo}
            onChange={(event) => setForm({ ...form, registrationNo: event.target.value })}
            required
          />
          <small>Format: FA23-BSE-026</small>
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="new-password"
            minLength="8"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
        </label>
        <label>
          Confirm password
          <input
            type="password"
            autoComplete="new-password"
            minLength="8"
            value={form.confirmPassword}
            onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
            required
          />
        </label>
        <Message>{error}</Message>
        <button className="button button-primary button-full" disabled={busy}>
          {busy ? "Creating account..." : "Create student account"}
        </button>
      </form>
      <p className="auth-switch">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

function StudentPage({ user, onLogout }) {
  const [form, setForm] = useState({
    category: "",
    location: "",
    title: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!form.category) {
      setError("Select a complaint category.");
      return;
    }
    if (!form.location.trim()) {
      setError("Enter a location.");
      return;
    }
    if (!form.title.trim()) {
      setError("Enter a complaint title.");
      return;
    }
    if (!form.description.trim()) {
      setError("Enter a complaint description.");
      return;
    }
    setBusy(true);
    try {
      await api("/complaints", { method: "POST", body: JSON.stringify(form) });
      setForm({ category: "", location: "", title: "", description: "" });
      setSuccess("Your complaint was submitted with Pending status.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageFrame user={user} onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">STUDENT PORTAL</p>
          <h1>Submit a complaint</h1>
          <p>Tell us about a facility issue on campus.</p>
        </div>
      </div>
      <section className="panel form-panel">
        <form className="form-stack" noValidate onSubmit={submit}>
          <div className="form-grid">
            <label>
              Category
              <select
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label>
              Location
              <input
                maxLength="150"
                placeholder="Building, room or area"
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
                required
              />
            </label>
          </div>
          <label>
            Title
            <input
              maxLength="150"
              placeholder="Briefly describe the issue"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              required
            />
          </label>
          <label>
            Description
            <textarea
              rows="5"
              maxLength="2000"
              placeholder="Provide details that will help us address the issue."
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              required
            />
          </label>
          <Message>{error}</Message>
          <Message type="success">{success}</Message>
          <div>
            <button className="button button-primary" disabled={busy}>
              {busy ? "Submitting..." : "Submit complaint"}
            </button>
          </div>
        </form>
      </section>
    </PageFrame>
  );
}

function SummaryCard({ label, value, tone = "" }) {
  return (
    <div className={`summary-card ${tone}`}>
      <span>{label}</span>
      <strong>{value ?? 0}</strong>
    </div>
  );
}

function AdminPage({ user, onLogout }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  async function loadComplaints() {
    setError("");
    try {
      setData(await api("/admin/complaints"));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComplaints();
  }, []);

  async function updateStatus(id, status) {
    setError("");
    setUpdating(id);
    try {
      await api(`/admin/complaints/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadComplaints();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdating(null);
    }
  }

  const summary = data?.summary;
  return (
    <PageFrame user={user} onLogout={onLogout}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMINISTRATOR PORTAL</p>
          <h1>Complaint management</h1>
          <p>Review submitted complaints and update their status.</p>
        </div>
        <button className="button button-outline" onClick={loadComplaints}>Refresh</button>
      </div>

      <section className="summary-grid" aria-label="Complaint summary">
        <SummaryCard label="Total complaints" value={summary?.total} tone="summary-total" />
        {statuses.map((status) => (
          <SummaryCard
            key={status}
            label={status}
            value={summary?.byStatus?.[status]}
            tone={`summary-${status.toLowerCase().replace(" ", "-")}`}
          />
        ))}
      </section>

      <section className="panel category-panel">
        <h2>Complaints by category</h2>
        <div className="category-counts">
          {categories.map((category) => (
            <div className="category-count" key={category}>
              <span>{category}</span>
              <strong>{summary?.byCategory?.[category] ?? 0}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="panel table-panel">
        <div className="section-heading">
          <h2>All complaints</h2>
          <span>{data?.complaints.length ?? 0} records</span>
        </div>
        <Message>{error}</Message>
        {loading ? <p className="empty-state">Loading complaints...</p> : null}
        {!loading && data?.complaints.length === 0 ? (
          <p className="empty-state">No complaints have been submitted yet.</p>
        ) : null}
        {!loading && data?.complaints.length > 0 ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Complaint</th>
                  <th>Submitted</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.complaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td>
                      <strong>{complaint.student_name}</strong>
                      <small>{complaint.registration_no}</small>
                    </td>
                    <td>{complaint.category}</td>
                    <td>{complaint.location}</td>
                    <td className="complaint-cell">
                      <strong>{complaint.title}</strong>
                      <small>{complaint.description}</small>
                    </td>
                    <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
                    <td>
                      <select
                        aria-label={`Status for ${complaint.title}`}
                        value={complaint.status}
                        disabled={updating === complaint.id}
                        onChange={(event) => updateStatus(complaint.id, event.target.value)}
                      >
                        {statuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </PageFrame>
  );
}

function RequireRole({ user, role, children }) {
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api("/auth/me")
      .then(({ user: sessionUser }) => setUser(sessionUser))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  async function login(credentials) {
    const result = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    setUser(result.user);
    navigate(homeFor(result.user), { replace: true });
  }

  async function register(details) {
    const result = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify(details),
    });
    setUser(result.user);
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
    navigate("/login", { replace: true });
  }

  if (checkingSession) return <main className="loading-page">Loading campus portal...</main>;
  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={homeFor(user)} replace /> : <LoginPage onLogin={login} />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to={homeFor(user)} replace /> : <RegisterPage onRegister={register} />}
      />
      <Route
        path="/student"
        element={<RequireRole user={user} role="Student"><StudentPage user={user} onLogout={logout} /></RequireRole>}
      />
      <Route
        path="/admin"
        element={<RequireRole user={user} role="Administrator"><AdminPage user={user} onLogout={logout} /></RequireRole>}
      />
      <Route path="*" element={<Navigate to={user ? homeFor(user) : "/login"} replace />} />
    </Routes>
  );
}
