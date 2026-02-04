// backend/src/models/taskComment.model.js
import pool from "../db.js";

const TaskComment = {
  // Create a new comment for a task
  create: async ({ task_id, user_id, comment }) => {
    const result = await pool.query(
      `INSERT INTO task_comments (task_id, user_id, comment, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING *`,
      [task_id, user_id, comment]
    );
    return result.rows[0];
  },

  // Get all comments for a specific task
  findByTask: async (task_id) => {
    const result = await pool.query(
      `SELECT * FROM task_comments
       WHERE task_id = $1
       ORDER BY created_at ASC`,
      [task_id]
    );
    return result.rows;
  },

  // Get a single comment by its ID
  findById: async (id) => {
    const result = await pool.query(
      `SELECT * FROM task_comments WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  // Update a comment by its ID
  update: async (id, comment) => {
    const result = await pool.query(
      `UPDATE task_comments
       SET comment = $2, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, comment]
    );
    return result.rows[0];
  },

  // Delete a comment by its ID
  delete: async (id) => {
    await pool.query(
      `DELETE FROM task_comments WHERE id = $1`,
      [id]
    );
  }
};

export default TaskComment;
