import Task from "../models/task.model.js";
import Team from "../models/team.model.js";

const TaskController = {
  // Create a new task in a team
  createTask: async (req, res) => {
    try {
      const teamId = parseInt(req.params.id, 10);
      const { title, description, assignee_id, status, priority, due_date } = req.body;

      // Check if user is a team member
      const team = await Team.getTeamById(teamId, req.user.userId);
      if (!team) return res.status(404).json({ error: "Team not found or not a member" });

      const task = await Task.create({
        team_id: teamId,
        title,
        description: description || null,
        assignee_id: assignee_id ? parseInt(assignee_id, 10) : null,
        status: status || "todo",
        priority: priority || "medium",
        due_date: due_date ? new Date(due_date) : null,
      });

      res.json({ task });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create task" });
    }
  },

  // Get all tasks in a team
  getTasks: async (req, res) => {
    try {
      const teamId = parseInt(req.params.id, 10);
      const team = await Team.getTeamById(teamId, req.user.userId);
      if (!team) return res.status(404).json({ error: "Team not found or not a member" });

      const tasks = await Task.getTasksByTeam(teamId);
      res.json({ tasks });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  },

  // Get a single task
  getTask: async (req, res) => {
    try {
      const taskId = parseInt(req.params.taskId, 10);
      const task = await Task.findById(taskId);
      if (!task) return res.status(404).json({ error: "Task not found" });

      const team = await Team.getTeamById(task.team_id, req.user.userId);
      if (!team) return res.status(403).json({ error: "Not authorized" });

      res.json({ task });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch task" });
    }
  },

  // Update a task
  updateTask: async (req, res) => {
    try {
      const taskId = parseInt(req.params.taskId, 10);
      const fields = req.body;

      const task = await Task.findById(taskId);
      if (!task) return res.status(404).json({ error: "Task not found" });

      const team = await Team.getTeamById(task.team_id, req.user.userId);
      if (!team) return res.status(403).json({ error: "Not authorized" });

      const updatedTask = await Task.update(taskId, fields);
      res.json({ task: updatedTask });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update task" });
    }
  },

  // Delete a task
  deleteTask: async (req, res) => {
    try {
      const taskId = parseInt(req.params.taskId, 10);

      const task = await Task.findById(taskId);
      if (!task) return res.status(404).json({ error: "Task not found" });

      const team = await Team.getTeamById(task.team_id, req.user.userId);
      if (!team) return res.status(403).json({ error: "Not authorized" });

      // Only task assignee or team owner can delete
      const isOwner = team.owner_id === req.user.userId;
      const isAssignee = task.assignee_id === req.user.userId;

      if (!isOwner && !isAssignee) {
        return res.status(403).json({ error: "Not authorized" });
      }

      await Task.delete(taskId);
      res.json({ message: "Task deleted" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete task" });
    }
  },
};

export default TaskController;
