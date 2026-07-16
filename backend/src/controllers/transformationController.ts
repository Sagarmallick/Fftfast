import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { User } from '../models/User';
import { Transformation } from '../models/Transformation';
import { GeminiVisionService } from '../services/geminiVisionService';
import { offlineStore } from '../config/offlineStore';
import mongoose from 'mongoose';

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

      const {
        baselineWeight,
        baselineBodyFat,
        injuries,
        bloodGroup,
        targetPhysiqueArchetypeId,
        age,
        height,
        targetWeight,
        targetBodyFat,
        journeyStartDate,
        breakfastTimeRange,
        lunchTimeRange,
        workoutTimeRange,
        dinnerTimeRange,
      } = req.body;

      if (mongoose.connection.readyState !== 1) {
        const user = offlineStore.upsertUser(userId, email, {
          baselineWeight,
          baselineBodyFat,
          injuries: injuries || [],
          bloodGroup,
          targetPhysiqueArchetypeId: targetPhysiqueArchetypeId || 'lean-athletic',
          age,
          height,
          targetWeight,
          targetBodyFat,
          journeyStartDate,
          breakfastTimeRange,
          lunchTimeRange,
          workoutTimeRange,
          dinnerTimeRange,
        });

        res.status(200).json({
          success: true,
          message: 'Profile configured successfully (offline mode)',
          data: user,
        });
        return;
      }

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
          age,
          height,
          targetWeight,
          targetBodyFat,
          journeyStartDate,
          breakfastTimeRange,
          lunchTimeRange,
          workoutTimeRange,
          dinnerTimeRange,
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
   * Retrieves the user profile details
   */
  static async getProfile(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized: Authentication required' });
        return;
      }

      if (mongoose.connection.readyState !== 1) {
        const user = offlineStore.getUser(userId);
        if (!user) {
          res.status(404).json({ error: 'Profile not setup yet (offline mode)' });
          return;
        }
        res.status(200).json({
          success: true,
          data: user,
        });
        return;
      }

      const user = await User.findOne({ supabaseId: userId });
      if (!user) {
        res.status(404).json({ error: 'Profile not setup yet' });
        return;
      }

      res.status(200).json({
        success: true,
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

      let targetPhysiqueArchetypeId = 'lean-athletic';
      let injuries: string[] = [];

      if (mongoose.connection.readyState !== 1) {
        const user = offlineStore.getUser(userId);
        if (user) {
          targetPhysiqueArchetypeId = user.targetPhysiqueArchetypeId || 'lean-athletic';
          injuries = user.injuries || [];
        }
      } else {
        const user = await User.findOne({ supabaseId: userId });
        if (!user) {
          res.status(404).json({ error: 'User profile not found. Please setup profile first.' });
          return;
        }
        targetPhysiqueArchetypeId = user.targetPhysiqueArchetypeId;
        injuries = user.injuries;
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
        targetPhysiqueArchetypeId,
        injuries
      );

      if (mongoose.connection.readyState !== 1) {
        const plan = offlineStore.saveTransformation(userId, {
          originalImageUrl: originalImageUrl || '',
          targetPhysiqueArchetypeId,
          currentWeight,
          targetWeight,
          estimatedWeeks: roadmapPlan.estimatedWeeks,
          dailyMacroTargets: roadmapPlan.dailyMacroTargets,
          milestones: roadmapPlan.milestones,
        });

        res.status(201).json({
          success: true,
          message: 'Transformation roadmap generated successfully (offline mode)',
          data: plan,
        });
        return;
      }

      // Create new transformation plan log
      const transformation = new Transformation({
        userId,
        originalImageUrl: originalImageUrl || '',
        targetPhysiqueArchetypeId,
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

      if (mongoose.connection.readyState !== 1) {
        const plan = offlineStore.getLatestTransformation(userId);
        if (!plan) {
          res.status(404).json({ success: false, error: 'No transformation plan found (offline mode)' });
          return;
        }
        res.status(200).json({
          success: true,
          data: plan,
        });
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

