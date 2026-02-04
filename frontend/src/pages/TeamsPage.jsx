// src/pages/TeamsPage.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as teamsApi from "../api/teams";

export default function TeamsPage() {
  const { token } = useAuth();
  const [teams, setTeams] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        setLoading(true);
        // FIX: use listTeams instead of getTeams
        const data = await teamsApi.listTeams(token);
        const list = Array.isArray(data) ? data : data.teams || [];
        if (active) setTeams(list);
      } catch (err) {
        console.error(err);
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [token]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      setCreating(true);
      const created = await teamsApi.createTeam(token, form);
      setTeams((prev) => [...prev, created.team || created]);
      setForm({ name: "", description: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <section className="teams-layout">
      <div className="panel">
        <h2 className="panel-title">Your teams</h2>
        <p className="muted small">
          Select a team to view members and (later) manage tasks.
        </p>

        {loading ? (
          <div className="skeleton-list">
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        ) : teams.length === 0 ? (
          <p className="muted">No teams yet. Create your first one!</p>
        ) : (
          <ul className="team-list">
            {teams.map((team) => (
              <li key={team.id} className="team-card">
                <div className="team-avatar">
                  {team.name?.[0]?.toUpperCase() || "T"}
                </div>
                <div className="team-info">
                  <Link to={`/teams/${team.id}`} className="team-name">
                    {team.name}
                  </Link>
                  {team.description && (
                    <p className="team-description">{team.description}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {error && <div className="alert alert-error">{error}</div>}
      </div>

      <div className="panel panel-secondary">
        <h3 className="panel-title">Create a new team</h3>
        <form className="form compact" onSubmit={handleCreate}>
          <label className="field">
            <span>Team name</span>
            <input
              className="input"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Description (optional)</span>
            <textarea
              className="input input-textarea"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </label>

          <button className="btn-primary" type="submit" disabled={creating}>
            {creating ? "Creating…" : "Create team"}
          </button>
        </form>
      </div>
    </section>
  );
}
