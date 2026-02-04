// src/components/CommentPanel.jsx
import { useEffect, useState } from "react";
import * as commentsApi from "../api/comments";
import { useAuth } from "../context/AuthContext";

export default function CommentPanel({ teamId, task, onClose }) {
  const { token, user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);

  // edit & delete state
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!task) return;
    let active = true;

    (async () => {
      try {
        const data = await commentsApi.listComments(token, teamId, task.id);
        if (!active) return;
        setComments(data.comments || data || []);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [teamId, task, token]);

  if (!task) return null;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const created = await commentsApi.createComment(
      token,
      teamId,
      task.id,
      text.trim(),
    );

    setComments((prev) => [...prev, created.comment || created]);
    setText("");
  };

  // --- EDIT COMMENT -------------------------------------------------

  const startEdit = (comment) => {
    setEditingId(comment.id);
    setEditingText(comment.comment);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const handleUpdate = async () => {
    if (!editingId || !editingText.trim()) return;

    try {
      setSavingId(editingId);
      const updated = await commentsApi.updateComment(
        token,
        teamId,
        task.id,
        editingId,
        editingText.trim(),
      );
      const updatedComment = updated.comment || updated;

      setComments((prev) =>
        prev.map((c) =>
          c.id === updatedComment.id ? { ...c, ...updatedComment } : c,
        ),
      );

      setEditingId(null);
      setEditingText("");
    } catch (err) {
      alert(err.message || "Failed to update comment");
    } finally {
      setSavingId(null);
    }
  };

  // --- DELETE COMMENT -----------------------------------------------

  const handleDelete = async (comment) => {
    if (!window.confirm("Delete this comment?")) return;

    try {
      setDeletingId(comment.id);
      await commentsApi.deleteComment(token, teamId, task.id, comment.id);
      setComments((prev) => prev.filter((c) => c.id !== comment.id));
    } catch (err) {
      alert(err.message || "Failed to delete comment");
    } finally {
      setDeletingId(null);
    }
  };

  const initials = user?.name?.[0]?.toUpperCase() ?? "U";

  return (
    <div className="comment-panel">
      <div className="comment-header">
        <h3>Comments</h3>
        <button
          type="button"
          className="btn-ghost btn-small"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <p className="muted small">Task: {task.title}</p>

      <div className="comment-list">
        {loading ? (
          <p className="muted small">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="muted small">No comments yet.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="comment-row">
              <div className="avatar-mini">{initials}</div>
              <div>
                <div className="comment-meta small">
                  {user?.name || "User"} ·{" "}
                  {new Date(c.created_at).toLocaleString()}
                </div>

                {editingId === c.id ? (
                  <>
                    <textarea
                      className="input input-textarea"
                      rows={2}
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                    />
                    <div className="comment-actions">
                      <button
                        type="button"
                        className="btn-primary btn-small"
                        onClick={handleUpdate}
                        disabled={savingId === c.id || !editingText.trim()}
                      >
                        {savingId === c.id ? "Saving…" : "Save"}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost btn-small"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="comment-body">{c.comment}</div>
                    <div className="comment-actions">
                      <button
                        type="button"
                        className="btn-ghost btn-small"
                        onClick={() => startEdit(c)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-danger btn-small"
                        onClick={() => handleDelete(c)}
                        disabled={deletingId === c.id}
                      >
                        {deletingId === c.id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <form className="form compact" onSubmit={handleAdd}>
        <label className="field">
          <span>Add a comment</span>
          <textarea
            className="input input-textarea"
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <button className="btn-primary btn-small" type="submit">
          Post comment
        </button>
      </form>
    </div>
  );
}
