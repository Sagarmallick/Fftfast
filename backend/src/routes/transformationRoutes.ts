import { Router } from 'express';
import { TransformationController } from '../controllers/transformationController';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

// Secure all endpoints using Supabase JWT validation middleware
router.post('/setup', requireAuth as any, TransformationController.setupProfile as any);
router.get('/profile', requireAuth as any, TransformationController.getProfile as any);
router.post('/generate', requireAuth as any, TransformationController.generatePlan as any);
router.get('/active', requireAuth as any, TransformationController.getActivePlan as any);

export default router;
