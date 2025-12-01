import { Router } from "express";
import {
  createSession,
  deleteSession,
  getAllSessions,
  getSessionById,
  updateSessionProgress,
} from "../controllers/session.controller";

const router = Router();

// Route to create a new session
router.post("/", createSession);

// Route to get all sessions
router.get("/", getAllSessions);

// Route to get a session by its ID
router.get("/:sessionId", getSessionById);

// Route to update session progress
router.put("/:sessionId/progress", updateSessionProgress);

// Route to update session (for reset functionality)
router.delete("/:sessionId", deleteSession);

export default router;
