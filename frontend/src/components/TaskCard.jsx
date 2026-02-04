// src/components/TaskCard.jsx
import { useState } from "react";

export default function TaskCard({
  task,
  assigneesMap,
  onEdit,
  onDelete,
  onOpenComments,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const assignee = assigneesMap.get(task.assignee_id);

  const handleEdit = () => {
    setMenuOpen(false);
    onEdit(task);
  };

  const handleDelete = () => {
    setMenuOpen(false);
    onDelete(task);
  };

  return (
    <div className="task-card" onMouseLeave={() => setMenuOpen(false)}>
      <div className="task-card-header">
        <span className="task-title">{task.title}</span>
        <button
          type="button"
          className="task-menu-btn"
          onClick={() => setMenuOpen((x) => !x)}
        >
          ⋮
        </button>
        {menuOpen && (
          <div className="task-menu">
            <button
              type="button"
              className="btn-ghost btn-small"
              onClick={handleEdit}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn-danger btn-small"
              onClick={handleDelete}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {task.description && (
        <p className="task-description">
          {task.description.length > 120
            ? `${task.description.slice(0, 120)}…`
            : task.description}
        </p>
      )}

      <div className="task-meta-row">
        <span className={`pill pill-priority-${task.priority || "medium"}`}>
          {task.priority || "medium"}
        </span>
        {task.due_date && (
          <span className="pill pill-soft">
            Due {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>

      <div className="task-footer-row">
        {assignee && (
          <div className="task-assignee">
            <div className="avatar-mini">
              {assignee.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <span>{assignee.name}</span>
          </div>
        )}
        <button
          type="button"
          className="btn-primary btn-small"
          onClick={() => onOpenComments(task)}
        >
          Comments
        </button>
      </div>
    </div>
  );
}
