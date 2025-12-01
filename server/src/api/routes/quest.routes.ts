import { Router } from "express";
import {
  createQuest,
  deleteQuest,
  getAllQuests,
  getQuestById,
  updateQuest,
} from "../controllers/quest.controller";

const router = Router();

// Route to create a new quest
router.post("/", createQuest);

// Route to get all quests
router.get("/", getAllQuests);

// Route to get a quest by its ID
router.get("/:questId", getQuestById);

// Route to update a quest
router.put("/:questId", updateQuest);

// Route to delete a quest
router.delete("/:questId", deleteQuest);

export default router;
