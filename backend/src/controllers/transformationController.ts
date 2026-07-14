import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { User } from '../models/User';
import { Transformation } from '../models/Transformation';
import { GeminiVisionService } from '../services/geminiVisionService';

export class TransformationController {
  /**
   * Sets up or updates the user profile with physical baseline parameters
   */
  static async setupProfile(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id;
      const email = req.user?.email;

      if (!userId || !email) {
        res.status(401).json({ error: 'Unauthorized: Authenticated user context required' });
        return;
      }

      const { baselineWeight, baselineBodyFat, injuries, bloodGroup, targetPhysiqueArchetypeId } = req.body;

      // Upsert the user profile
      const user = await User.findOneAndUpdate(
        { supabaseId: userId },
        {
          email,
          baselineWeight,
          baselineBodyFat,
          injuries: injuries || [],
          bloodGroup,
          targetPhysiqueArchetypeId: targetPhysiqueArchetypeId || 'lean-athletic',
        },
        { new: true, upsert: true }
      );

      res.status(200).json({
        success: true,
        message: 'Profile configured successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generates a new body transformation roadmap delta blueprint using visual uploads or biometric criteria
   */
  static async generatePlan(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized: Authenticated user context required' });
        return;
      }

      const user = await User.findOne({ supabaseId: userId });
      if (!user) {
        res.status(404).json({ error: 'User profile not found. Please setup profile first.' });
        return;
      }

      const { currentWeight, targetWeight, originalImageUrl } = req.body;

      if (!currentWeight || !targetWeight) {
        res.status(400).json({ error: 'Missing required parameters: currentWeight and targetWeight' });
        return;
      }

      // Invoke Gemini to generate a custom fitness roadmap and calorie target structure
      const roadmapPlan = await GeminiVisionService.generateTransformationPlan(
        currentWeight,
        targetWeight,
        user.targetPhysiqueArchetypeId,
        user.injuries
      );

      // Create new transformation plan log
      const transformation = new Transformation({
        userId,
        originalImageUrl: originalImageUrl || '',
        targetPhysiqueArchetypeId: user.targetPhysiqueArchetypeId,
        currentWeight,
        targetWeight,
        estimatedWeeks: roadmapPlan.estimatedWeeks,
        dailyMacroTargets: roadmapPlan.dailyMacroTargets,
        milestones: roadmapPlan.milestones,
      });

      await transformation.save();

      res.status(201).json({
        success: true,
        message: 'Transformation roadmap generated successfully',
        data: transformation,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves active transformation roadmap profiles
   */
  static async getActivePlan(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const plan = await Transformation.findOne({ userId }).sort({ createdAt: -1 });

      if (!plan) {
        res.status(404).json({ success: false, error: 'No transformation plan found' });
        return;
      }

      res.status(200).json({
        success: true,
        data: plan,
      });
    } catch (error) {
      next(error);
    }
  }
}
