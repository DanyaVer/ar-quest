import { Request, Response } from "express";
import mongoose from "mongoose";
import { io } from "../..";
import { Quest } from "../models/Quest";
import { Session } from "../models/Session";

/**
 * Creates a new play session for a quest.
 * @route POST /api/sessions
 */
export const createSession = async (req: Request, res: Response) => {
  try {
    const { questId } = req.body;

    if (!questId || !mongoose.Types.ObjectId.isValid(questId)) {
      return res.status(400).json({ message: "A valid questId is required." });
    }

    // Verify that the quest exists
    const questExists = await Quest.findById(questId);
    if (!questExists) {
      return res.status(404).json({ message: "Quest not found." });
    }

    const newSession = new Session({
      questId,
      // Default values for currentStep (1) and unlockedSteps ([1]) are set in the model
    });

    const savedSession = await newSession.save();
    res.status(201).json(savedSession);
  } catch (error) {
    console.error("Error creating session:", error);
    res.status(500).json({ message: "Server error while creating session." });
  }
};

/**
 * Retrieves a session by its ID.
 * @route GET /api/sessions/:sessionId
 */
export const getSessionById = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid session ID format." });
    }

    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found." });
    }

    res.status(200).json(session);
  } catch (error) {
    console.error("Error fetching session:", error);
    res.status(500).json({ message: "Server error while fetching session." });
  }
};

/**
 * Updates the progress of a session.
 * @route PUT /api/sessions/:sessionId/progress
 */
export const updateSessionProgress = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { currentStep, unlockedSteps } = req.body;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid session ID format." });
    }

    if (typeof currentStep !== "number" || !Array.isArray(unlockedSteps)) {
      return res.status(400).json({
        message:
          "Invalid payload. currentStep (number) and unlockedSteps (array) are required.",
      });
    }

    const updatedSession = await Session.findByIdAndUpdate(
      sessionId,
      { currentStep, unlockedSteps },
      { new: true, runValidators: true } // `new: true` returns the updated document
    );

    if (!updatedSession) {
      return res.status(404).json({ message: "Session not found." });
    }

    // After successfully updating the database, emit an event to the specific session room.
    // The event is named 'progress_updated', and we send the new session data as the payload.
    io.to(sessionId).emit("progress_updated", updatedSession);
    console.log(`📢 Emitted 'progress_updated' to room: ${sessionId}`);

    res.status(200).json(updatedSession);
  } catch (error) {
    console.error("Error updating session progress:", error);
    res
      .status(500)
      .json({ message: "Server error while updating session progress." });
  }
};

/**
 * Retrieves all active sessions, populated with Quest info.
 * @route GET /api/sessions
 */
export const getAllSessions = async (req: Request, res: Response) => {
  try {
    const sessions = await Session.find()
      .populate("questId", "title steps") // Get title and steps count
      .sort({ updatedAt: -1 }); // Newest active first
    res.status(200).json(sessions);
  } catch (error) {
    console.error("Error fetching sessions:", error);
    res.status(500).json({ message: "Server error fetching sessions." });
  }
};

/**
 * Deletes a session.
 * @route DELETE /api/sessions/:sessionId
 */
export const deleteSession = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid session ID." });
    }
    await Session.findByIdAndDelete(sessionId);
    res.status(200).json({ message: "Session deleted." });
  } catch (error) {
    console.error("Error deleting session:", error);
    res.status(500).json({ message: "Server error deleting session." });
  }
};
