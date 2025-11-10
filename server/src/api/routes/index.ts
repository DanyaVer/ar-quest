import { Router } from "express";
import questRoutes from "./quest.routes";
import sessionRoutes from "./session.routes";
import uploadRoutes from "./upload.routes";

const router = Router();

// All quest-related routes will be prefixed with /quests
router.use("/quests", questRoutes);

// All session-related routes will be prefixed with /sessions
router.use("/sessions", sessionRoutes);

// All upload-related routes will be prefixed with /uploads
router.use("/uploads", uploadRoutes);

export default router;
