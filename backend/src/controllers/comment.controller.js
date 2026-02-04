// backend/src/controllers/comment.controller.js
import TaskComment from "../models/taskComment.model.js";
import Task from "../models/task.model.js";
import Team from "../models/team.model.js";

const CommentController = {
  // Add a new comment to a task
  addComment: async (req, res) => {
    try {
      const taskId = parseInt(req.params.taskId, 10);
      const { comment } = req.body;

      const task = await Task.getTaskById(taskId);
      if (!task) return res.status(404).json({ error: "Task not found" });

      const team = await Team.getTeamById(task.team_id, req.user.userId);
      if (!team) return res.status(403).json({ error: "Not authorized" });

      const newComment = await TaskComment.create({
        task_id: taskId,
        user_id: req.user.userId,
        comment,
      });

      res.json({ comment: newComment });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to add comment" });
    }
  },

  // Get all comments for a task
  getComments: async (req, res) => {
    try {
      const taskId = parseInt(req.params.taskId, 10);

      const task = await Task.getTaskById(taskId);
      if (!task) return res.status(404).json({ error: "Task not found" });

      const team = await Team.getTeamById(task.team_id, req.user.userId);
      if (!team) return res.status(403).json({ error: "Not authorized" });

      const comments = await TaskComment.findByTask(taskId);
      res.json({ comments });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  },

  // Update a comment
  updateComment: async (req, res) => {
    try {
      const commentId = parseInt(req.params.commentId, 10);
      const { comment } = req.body;

      const existingComment = await TaskComment.findById(commentId);
      if (!existingComment) return res.status(404).json({ error: "Comment not found" });

      const task = await Task.getTaskById(existingComment.task_id);
      const team = await Team.getTeamById(task.team_id, req.user.userId);

      if (existingComment.user_id !== req.user.userId && team.owner_id !== req.user.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const updatedComment = await TaskComment.update(commentId, comment);
      res.json({ comment: updatedComment });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update comment" });
    }
  },

  // Delete a comment
  deleteComment: async (req, res) => {
    try {
      const commentId = parseInt(req.params.commentId, 10);

      const existingComment = await TaskComment.findById(commentId);
      if (!existingComment) return res.status(404).json({ error: "Comment not found" });

      const task = await Task.getTaskById(existingComment.task_id);
      const team = await Team.getTeamById(task.team_id, req.user.userId);

      if (existingComment.user_id !== req.user.userId && team.owner_id !== req.user.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      await TaskComment.delete(commentId);
      res.json({ message: "Comment deleted" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  },
};

export default CommentController;
