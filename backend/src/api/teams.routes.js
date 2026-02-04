// backend/src/api/teams.routes.js
import express from "express";
import {
  create,
  list,
  get,
  inviteMember,
  kickMember,
} from "../controllers/team.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import tasksRouter from "./tasks.routes.js"; // import tasks routes

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Team routes
router.post("/", create);                  // Create team
router.get("/", list);                     // List user's teams
router.get("/:id", get);                   // Get team details
router.post("/:id/members", inviteMember);// Invite/add member
router.delete("/:id/members/:userId", kickMember); // Remove member

// Nested Tasks routes under team
router.use("/:id/tasks", tasksRouter);    // Mount tasks router

export default router;
