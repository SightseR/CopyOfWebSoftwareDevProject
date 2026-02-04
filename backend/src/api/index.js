// backend/src/api/index.js
import express from "express";
import emojis from "./emojis.js";
import auth from "./auth.routes.js";
import teams from "./teams.routes.js";
import tasks from "./tasks.routes.js"; // new import

const router = express.Router();

router.get("/", (_req, res) => {
  res.json({ message: "API - WebCodeX Task Manager" });
});

router.use("/emojis", emojis);
router.use("/auth", auth);
router.use("/teams", teams);

// Nest tasks routes under teams/:teamId/tasks
router.use("/teams/:teamId/tasks", tasks);

export default router;
