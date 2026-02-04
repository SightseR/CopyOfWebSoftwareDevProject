// backend/src/api/tasks.routes.js
import express from "express";
import TaskController from "../controllers/task.controller.js";
import CommentController from "../controllers/comment.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = express.Router({ mergeParams: true }); // mergeParams allows access to :id from /teams/:id

// Tasks
router.post("/", authenticateToken, TaskController.createTask);
router.get("/", authenticateToken, TaskController.getTasks);
router.get("/:taskId", authenticateToken, TaskController.getTask);
router.patch("/:taskId", authenticateToken, TaskController.updateTask);
router.delete("/:taskId", authenticateToken, TaskController.deleteTask);

// Comments
router.post("/:taskId/comments", authenticateToken, CommentController.addComment);
router.get("/:taskId/comments", authenticateToken, CommentController.getComments);
router.patch("/:taskId/comments/:commentId", authenticateToken, CommentController.updateComment);
router.delete("/:taskId/comments/:commentId", authenticateToken, CommentController.deleteComment);

export default router;
