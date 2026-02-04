// src/components/TaskModal.jsx
import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  description: "",
  assignee_id: "",
  status: "todo",
  priority: "medium",
  due_date: "",
};

export default function TaskModal({ open, onClose, onSave, members, initial }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (initial) {
      setForm({
        ...emptyForm,
        ...initial,
        assignee_id: initial.assignee_id || "",
        due_date: initial.due_date
          ? initial.due_date.slice(0, 10)
          : "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [initial, open]);

  if (!open) return null;

  const handleChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
      due_date: form.due_date || null,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal glass-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <h3>{initial ? "Edit task" : "Create task"}</h3>
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Title</span>
            <input
              className="input"
              required
              value={form.title}
              onChange={handleChange("title")}
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              className="input input-textarea"
              rows={3}
              value={form.description}
              onChange={handleChange("description")}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Status</span>
              <select
                className="input"
                value={form.status}
                onChange={handleChange("status")}
              >
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>

            <label className="field">
              <span>Priority</span>
              <select
                className="input"
                value={form.priority}
                onChange={handleChange("priority")}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Assignee</span>
              <select
                className="input"
                value={form.assignee_id}
                onChange={handleChange("assignee_id")}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Due date</span>
              <input
                className="input"
                type="date"
                value={form.due_date}
                onChange={handleChange("due_date")}
              />
            </label>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="btn-primary" type="submit">
              {initial ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
