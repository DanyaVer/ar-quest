import { Request, Response } from 'express';
import { Quest } from '../models/Quest';
import mongoose from 'mongoose';

/**
 * Creates a new quest.
 * @route POST /api/quests
 */
export const createQuest = async (req: Request, res: Response) => {
  try {
    const { title, description, steps } = req.body;

    if (!title || !steps || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ message: 'Title and at least one step are required.' });
    }

    const newQuest = new Quest({
      title,
      description,
      steps,
    });

    const savedQuest = await newQuest.save();
    res.status(201).json(savedQuest);
  } catch (error) {
    console.error('Error creating quest:', error);
    if (error instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({ message: 'Validation Error', details: error.errors });
    }
    res.status(500).json({ message: 'Server error while creating quest.' });
  }
};

/**
 * Retrieves a quest by its ID.
 * @route GET /api/quests/:questId
 */
export const getQuestById = async (req: Request, res: Response) => {
  try {
    const { questId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(questId)) {
      return res.status(400).json({ message: 'Invalid quest ID format.' });
    }

    const quest = await Quest.findById(questId);

    if (!quest) {
      return res.status(404).json({ message: 'Quest not found.' });
    }

    res.status(200).json(quest);
  } catch (error) {
    console.error('Error fetching quest:', error);
    res.status(500).json({ message: 'Server error while fetching quest.' });
  }
};