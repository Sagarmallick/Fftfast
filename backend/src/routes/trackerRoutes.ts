import { Router } from 'express';
import { TrackerController } from '../controllers/trackerController';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

// Secure all endpoints using Supabase JWT validation middleware
router.post('/meal', requireAuth as any, TrackerController.logVisualMeal as any);
router.delete('/meal', requireAuth as any, TrackerController.deleteMeal as any);
router.post('/correct', requireAuth as any, TrackerController.correctMealFlags as any);
router.get('/summary', requireAuth as any, TrackerController.getDailySummary as any);

export default router;
