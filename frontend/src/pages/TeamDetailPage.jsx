import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as teamsApi from "../api/teams";
import * as tasksApi from "../api/tasks";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import CommentPanel from "../components/CommentPanel";

export default function TeamDetailPage() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [commentsTask, setCommentsTask] = useState(null);
  const [saving, setSaving] = useState(false);

  // state for members UI
  const [inviteEmail, setInviteEmail] = useState("");
  const [memberSaving, setMemberSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const t = await teamsApi.getTeam(token, id);
      const teamData = t.team || t;
      setTeam(teamData);

      try {
        const taskRes = await tasksApi.listTasks(token, id);
        setTasks(taskRes.tasks || taskRes || []);
      } catch (err) {
        console.warn("Failed to list tasks", err);
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, token]);

  const members = team?.members || [];

  // --- OWNER DETECTION (NEW) ------------------------------------
  const ownerId = team ? team.owner_id ?? team.ownerId : null;
  const ownerMember = members.find(
    (m) => String(m.id) === String(ownerId)
  );

  // logged-in user is owner if their email matches the owner's email
  const isOwner = !!user && !!ownerMember && ownerMember.email === user.email;
  // ---------------------------------------------------------------

  const assigneesMap = useMemo(() => {
    const m = new Map();
    for (const mem of members) m.set(mem.id, mem);
    return m;
  }, [members]);

  const byStatus = useMemo(() => {
    const buckets = { todo: [], "in-progress": [], done: [] };
    for (const task of tasks) {
      const s = task.status || "todo";
      (buckets[s] || buckets.todo).push(task);
    }
    return buckets;
  }, [tasks]);

  const openCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSaving(true);
    try {
      if (editingTask) {
        const updated = await tasksApi.updateTask(
          token,
          id,
          editingTask.id,
          payload,
        );
        const t = updated.task || updated;
        setTasks((prev) =>
          prev.map((x) => (x.id === t.id ? { ...x, ...t } : x)),
        );
      } else {
        const created = await tasksApi.createTask(token, id, payload);
        setTasks((prev) => [...prev, created.task || created]);
      }
      setModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async (task) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await tasksApi.deleteTask(token, id, task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      setError(err.message);
    }
  };

  // add member
  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setError("");
    try {
      setMemberSaving(true);
      await teamsApi.addMember(token, id, inviteEmail.trim());
      setInviteEmail("");
      await load(); // refresh team + members
    } catch (err) {
      setError(err.message || "Failed to add member");
    } finally {
      setMemberSaving(false);
    }
  };

  // remove member
  const handleRemoveMember = async (member) => {
    if (!window.confirm(`Remove ${member.name || member.email}?`)) return;

    setError("");
    try {
      setMemberSaving(true);
      await teamsApi.removeMember(token, id, member.id);
      await load();
    } catch (err) {
      setError(err.message || "Failed to remove member");
    } finally {
      setMemberSaving(false);
    }
  };

  if (loading && !team) {
    return <div className="panel">Loading team…</div>;
  }

  if (!team) {
    return (
      <div className="panel">
        <p className="muted small">
          Could not load team.{" "}
          <Link to="/teams" className="link">
            Back to teams
          </Link>
        </p>
      </div>
    );
  }

  return (
    <section className="team-detail-grid">
      <div className="panel">
        <header className="team-detail-header">
          <div>
            <Link to="/teams" className="link small">
              ← Back to teams
            </Link>
            <h2 className="panel-title">{team.name}</h2>
            {team.description && (
              <p className="muted small">{team.description}</p>
            )}
          </div>
          <div className="badge">
            Owner ID: <span>{ownerId}</span>
          </div>
        </header>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="board-header">
          <h3 className="panel-subtitle">Task board</h3>
          <button className="btn-primary btn-small" onClick={openCreate}>
            + New task
          </button>
        </div>

        <div className="task-board">
          {["todo", "in-progress", "done"].map((status) => (
            <div key={status} className="task-column glass-column">
              <div className="task-column-header">
                <span className={`status-dot status-${status}`} />
                <span className="task-column-title">
                  {status === "todo"
                    ? "To do"
                    : status === "in-progress"
                    ? "In progress"
                    : "Done"}
                </span>
                <span className="task-column-count">
                  {byStatus[status].length}
                </span>
              </div>
              <div className="task-column-body">
                {byStatus[status].length === 0 ? (
                  <p className="empty-column">No tasks</p>
                ) : (
                  byStatus[status].map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      assigneesMap={assigneesMap}
                      onEdit={(t) => {
                        setEditingTask(t);
                        setModalOpen(true);
                      }}
                      onDelete={handleDeleteTask}
                      onOpenComments={(t) => setCommentsTask(t)}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel panel-secondary">
        <h3 className="panel-subtitle">Members</h3>

        {/* Owner-only: invite member form */}
        {isOwner && (
          <form
            className="form compact member-add-form"
            onSubmit={handleAddMember}
          >
            <label className="field">
              <span className="small">Invite member by email</span>
              <input
                type="email"
                className="input"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="user@example.com"
              />
            </label>
            <button
              type="submit"
              className="btn-primary btn-small"
              disabled={memberSaving || !inviteEmail.trim()}
            >
              {memberSaving ? "Adding…" : "Add member"}
            </button>
          </form>
        )}

        {members.length === 0 ? (
          <p className="muted small">No members yet.</p>
        ) : (
          <ul className="member-list">
            {members.map((m) => (
              <li key={m.id} className="member-row">
                <div className="member-avatar">
                  {m.name?.[0]?.toUpperCase() ?? "M"}
                </div>
                <div className="member-info">
                  <div className="member-name">
                    {m.name}
                    {String(m.id) === String(ownerId) && (
                      <span className="chip chip-owner">Owner</span>
                    )}
                  </div>
                  <div className="member-email">{m.email}</div>
                </div>

                {/* Owner can remove everyone except themself */}
                {isOwner && String(m.id) !== String(ownerId) && (
                  <button
                    type="button"
                    className="btn-ghost btn-small"
                    onClick={() => handleRemoveMember(m)}
                    disabled={memberSaving}
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {commentsTask && (
          <CommentPanel
            teamId={id}
            task={commentsTask}
            onClose={() => setCommentsTask(null)}
          />
        )}
      </div>

      <TaskModal
        open={modalOpen}
        initial={editingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        members={members}
        saving={saving}
      />
    </section>
  );
}
