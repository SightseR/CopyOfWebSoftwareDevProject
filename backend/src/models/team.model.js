// backend/src/models/team.model.js
import pool from "../db.js";

const Team = {
  // Create a new team and assign the creator as owner
  createTeam: async ({ name, description, ownerId }) => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Insert team
      const teamRes = await client.query(
        `INSERT INTO teams (name, description, owner_id, created_at)
         VALUES ($1, $2, $3, NOW())
         RETURNING *`,
        [name, description || null, ownerId]
      );
      const team = teamRes.rows[0];

      // Add owner as team member
      await client.query(
        `INSERT INTO team_members (team_id, user_id, role, joined_at)
         VALUES ($1, $2, 'owner', NOW())`,
        [team.id, ownerId]
      );

      await client.query("COMMIT");
      return team;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  // Get all teams for a user
  getUserTeams: async (userId) => {
    const res = await pool.query(
      `SELECT t.*
       FROM teams t
       JOIN team_members tm ON t.id = tm.team_id
       WHERE tm.user_id = $1
       ORDER BY t.created_at DESC`,
      [userId]
    );
    return res.rows;
  },

  // Get team by ID for a specific user (to check membership)
  getTeamById: async (teamId, userId) => {
    const res = await pool.query(
      `SELECT t.*, tm.role
       FROM teams t
       JOIN team_members tm ON t.id = tm.team_id
       WHERE t.id = $1 AND tm.user_id = $2`,
      [teamId, userId]
    );
    return res.rows[0] || null;
  },

  // Add a member to a team
  addMember: async (teamId, email, currentUserId) => {
    const client = await pool.connect();
    try {
      // Only owner can invite
      const ownerCheck = await client.query(
        `SELECT 1 FROM team_members
         WHERE team_id = $1 AND user_id = $2 AND role = 'owner'`,
        [teamId, currentUserId]
      );
      if (ownerCheck.rowCount === 0) throw new Error("Only owner can invite members");

      // Find user by email
      const userRes = await client.query(
        `SELECT id FROM users WHERE email = $1`,
        [email]
      );
      if (userRes.rowCount === 0) throw new Error("User not found");

      const newUserId = userRes.rows[0].id;

      // Add member (ignore if already exists)
      await client.query(
        `INSERT INTO team_members (team_id, user_id, role, joined_at)
         VALUES ($1, $2, 'member', NOW())
         ON CONFLICT (team_id, user_id) DO NOTHING`,
        [teamId, newUserId]
      );

      return { success: true, userId: newUserId };
    } finally {
      client.release();
    }
  },

  // Remove a member from a team
  removeMember: async (teamId, userIdToRemove, currentUserId) => {
    // Only owner can remove
    const ownerCheck = await pool.query(
      `SELECT 1 FROM team_members
       WHERE team_id = $1 AND user_id = $2 AND role = 'owner'`,
      [teamId, currentUserId]
    );
    if (ownerCheck.rowCount === 0) throw new Error("Only owner can remove members");

    // Cannot remove self if owner
    if (userIdToRemove === currentUserId) throw new Error("Cannot remove yourself as owner");

    await pool.query(
      `DELETE FROM team_members
       WHERE team_id = $1 AND user_id = $2`,
      [teamId, userIdToRemove]
    );

    return { success: true };
  },

  // Get all members of a team
  getTeamMembers: async (teamId) => {
    const res = await pool.query(
      `SELECT u.id, u.email, u.name, tm.role, tm.joined_at
       FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.team_id = $1
       ORDER BY
         CASE WHEN tm.role = 'owner' THEN 1 ELSE 2 END,
         tm.joined_at`,
      [teamId]
    );
    return res.rows;
  }
};

export default Team;
