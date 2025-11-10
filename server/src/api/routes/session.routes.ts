import { Router } from 'express';
import {
  createSession,
  getSessionById,
  updateSessionProgress,
} from '../controllers/session.controller';

const router = Router();

// Route to create a new session
router.post('/', createSession);

// Route to get a session by its ID
router.get('/:sessionId', getSessionById);

// Route to update session progress
router.put('/:sessionId/progress', updateSessionProgress);

export default router;