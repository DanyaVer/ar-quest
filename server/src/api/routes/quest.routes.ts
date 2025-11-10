import { Router } from "express";
import { createQuest, getQuestById } from "../controllers/quest.controller";

const router = Router();

// Route to create a new quest
router.post("/", createQuest);

// Route to get a quest by its ID
router.get("/:questId", getQuestById);

export default router;
