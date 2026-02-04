// src/pages/LoginPage.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "alice@example.com",
    password: "12345678",
  });
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/teams");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="auth-grid">
      {/* animated nebula card */}
      <div className="auth-card auth-panel">
        <h1 className="text-gradient">Welcome back</h1>
        <p className="muted">
          Sign in to see your teams and tasks. Use the demo user or your own
          account.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              className="input"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              className="input"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="muted small">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="link">
            Create one
          </Link>
        </p>
      </div>

      <aside className="auth-side">
        <h2>Collaborate in real time.</h2>
        <p>
          Organize your teams, assign responsibilities, and track progress on a
          beautiful glass workspace over a cosmic background.
        </p>
        <ul className="feature-list">
          <li>✨ Team based boards</li>
          <li>🧑‍💻 Role-based collaboration</li>
          <li>🚀 Ready for real-time task updates</li>
        </ul>
      </aside>
    </section>
  );
}
