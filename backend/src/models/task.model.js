import db from '../db.js';

const Task = {
  // Create a new task
  create: async ({ team_id, title, description, assignee_id, status, priority, due_date }) => {
    try {
      const result = await db.query(
        `INSERT INTO tasks (team_id, title, description, assignee_id, status, priority, due_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [team_id, title, description, assignee_id, status, priority, due_date]
      );
      return result.rows[0];
    } catch (err) {
      console.error('Error creating task:', err);
      throw err;
    }
  },

  // Find a task by ID
  findById: async (id) => {
    try {
      const result = await db.query(`SELECT * FROM tasks WHERE id = $1`, [id]);
      return result.rows[0];
    } catch (err) {
      console.error('Error fetching task by ID:', err);
      throw err;
    }
  },

  // Alias for compatibility
  getTaskById: async (id) => {
    return Task.findById(id);
  },

  // Get all tasks for a specific team
  findByTeam: async (team_id) => {
    try {
      const result = await db.query(`SELECT * FROM tasks WHERE team_id = $1`, [team_id]);
      return result.rows;
    } catch (err) {
      console.error('Error fetching tasks for team:', err);
      throw err;
    }
  },

  // Update a task by ID
  update: async (id, fields) => {
    try {
      const keys = Object.keys(fields);
      if (keys.length === 0) return Task.findById(id); // nothing to update

      const setClause = keys.map((key, i) => `${key}=$${i + 1}`).join(', ');
      const values = Object.values(fields);
      values.push(id);

      const result = await db.query(
        `UPDATE tasks SET ${setClause} WHERE id=$${values.length} RETURNING *`,
        values
      );
      return result.rows[0];
    } catch (err) {
      console.error('Error updating task:', err);
      throw err;
    }
  },

  // Delete a task by ID
  delete: async (id) => {
    try {
      await db.query(`DELETE FROM tasks WHERE id = $1`, [id]);
    } catch (err) {
      console.error('Error deleting task:', err);
      throw err;
    }
  },
};

export default Task;
