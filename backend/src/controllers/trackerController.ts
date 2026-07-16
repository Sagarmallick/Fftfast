import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { DailyLog, IMeal, IMacros } from '../models/DailyLog';
import { GeminiVisionService } from '../services/geminiVisionService';
import { offlineStore } from '../config/offlineStore';
import mongoose from 'mongoose';

export class TrackerController {
  /**
   * Logs a meal using visual base64 image data
   */
  static async logVisualMeal(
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

      const { base64Image, mimeType, date } = req.body;
      if (!base64Image) {
        res.status(400).json({ error: 'Missing required base64Image string' });
        return;
      }

      const targetDate = date || new Date().toISOString().split('T')[0];

      // Invoke Gemini Vision to parse the image
      const analysis = await GeminiVisionService.analyzeMealImage(base64Image, mimeType);

      // Create new meal log entry
      const newMeal: IMeal = {
        mealName: analysis.mealName,
        estimatedMacros: analysis.estimatedMacros,
        correctionFlags: {
          brushed_with_ghee: analysis.possibleCorrections.brushed_with_ghee,
          restaurant_oily: analysis.possibleCorrections.restaurant_oily,
          large_portion: false,
          extra_protein: false,
        },
        corrected: false,
        loggedAt: new Date(),
      };

      if (mongoose.connection.readyState !== 1) {
        let log = offlineStore.getDailyLog(userId, targetDate);
        if (!log) {
          log = {
            userId,
            date: targetDate,
            meals: [],
          };
        }
        log.meals.push({
          _id: 'mock-meal-' + Math.random().toString(36).substr(2, 9),
          ...newMeal,
        });
        const savedLog = offlineStore.saveDailyLog(userId, targetDate, log);
        res.status(201).json({
          success: true,
          message: 'Meal logged successfully (offline mode)',
          data: {
            log: savedLog,
            latestMeal: savedLog.meals[savedLog.meals.length - 1],
          },
        });
        return;
      }

      // Find or create DailyLog for date
      let log = await DailyLog.findOne({ userId, date: targetDate });
      if (!log) {
        log = new DailyLog({
          userId,
          date: targetDate,
          meals: [],
        });
      }

      log.meals.push(newMeal);
      await log.save();

      res.status(201).json({
        success: true,
        message: 'Meal logged successfully',
        data: {
          log,
          latestMeal: log.meals[log.meals.length - 1],
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Adjusts meal macros based on visual user toggles (e.g. brushed with ghee, restaurant oily)
   */
  static async correctMealFlags(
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

      const { date, mealId, flags } = req.body;
      if (!date || !mealId || !flags) {
        res.status(400).json({ error: 'Missing parameter parameters: date, mealId, flags' });
        return;
      }

      if (mongoose.connection.readyState !== 1) {
        const log = offlineStore.getDailyLog(userId, date);
        if (!log) {
          res.status(404).json({ error: 'Daily log not found for the specified date (offline mode)' });
          return;
        }

        const meal = log.meals.find((m: any) => m._id?.toString() === mealId);
        if (!meal) {
          res.status(404).json({ error: 'Meal entry not found (offline mode)' });
          return;
        }

        // Update correction flags
        meal.correctionFlags = {
          ...meal.correctionFlags,
          ...flags,
        };

        const base = meal.estimatedMacros;
        const modified: IMacros = {
          calories: base.calories,
          protein: base.protein,
          carbs: base.carbs,
          fats: base.fats,
        };

        if (meal.correctionFlags.brushed_with_ghee) {
          modified.fats += 10;
          modified.calories += 90;
        }

        if (meal.correctionFlags.restaurant_oily) {
          modified.fats += 8;
          modified.calories += 72;
        }

        if (meal.correctionFlags.extra_protein) {
          modified.protein += 15;
          modified.calories += 60;
        }

        if (meal.correctionFlags.large_portion) {
          modified.calories = Math.round(modified.calories * 1.3);
          modified.protein = Math.round(modified.protein * 1.3);
          modified.carbs = Math.round(modified.carbs * 1.3);
          modified.fats = Math.round(modified.fats * 1.3);
        }

        meal.userOverriddenMacros = modified;
        meal.corrected = true;

        const savedLog = offlineStore.saveDailyLog(userId, date, log);

        res.status(200).json({
          success: true,
          message: 'Meal correction applied successfully (offline mode)',
          data: {
            log: savedLog,
            updatedMeal: meal,
          },
        });
        return;
      }

      const log = await DailyLog.findOne({ userId, date });
      if (!log) {
        res.status(404).json({ error: 'Daily log not found for the specified date' });
        return;
      }

      const meal = log.meals.find((m) => m._id?.toString() === mealId);
      if (!meal) {
        res.status(404).json({ error: 'Meal entry not found' });
        return;
      }

      // Update correction flags
      meal.correctionFlags = {
        ...meal.correctionFlags,
        ...flags,
      };

      // Perform macro corrections
      // Baseline defaults to initial visual estimation
      const base = meal.estimatedMacros;
      const modified: IMacros = {
        calories: base.calories,
        protein: base.protein,
        carbs: base.carbs,
        fats: base.fats,
      };

      // Rules:
      // 1. Brushed with ghee: +90 kcal, +10g fats
      if (meal.correctionFlags.brushed_with_ghee) {
        modified.fats += 10;
        modified.calories += 90;
      }

      // 2. Restaurant oily: +72 kcal, +8g fats
      if (meal.correctionFlags.restaurant_oily) {
        modified.fats += 8;
        modified.calories += 72;
      }

      // 3. Extra protein: +60 kcal, +15g protein
      if (meal.correctionFlags.extra_protein) {
        modified.protein += 15;
        modified.calories += 60;
      }

      // 4. Large portion: multiply current adjusted by 1.3
      if (meal.correctionFlags.large_portion) {
        modified.calories = Math.round(modified.calories * 1.3);
        modified.protein = Math.round(modified.protein * 1.3);
        modified.carbs = Math.round(modified.carbs * 1.3);
        modified.fats = Math.round(modified.fats * 1.3);
      }

      meal.userOverriddenMacros = modified;
      meal.corrected = true;

      await log.save();

      res.status(200).json({
        success: true,
        message: 'Meal correction applied successfully',
        data: {
          log,
          updatedMeal: meal,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves a user's daily log summary
   */
  static async getDailySummary(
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

      const date = req.query.date as string || new Date().toISOString().split('T')[0];

      if (mongoose.connection.readyState !== 1) {
        const log = offlineStore.getDailyLog(userId, date);
        res.status(200).json({
          success: true,
          data: log || { userId, date, meals: [], totalMacrosLogged: { calories: 0, protein: 0, carbs: 0, fats: 0 } },
        });
        return;
      }

      const log = await DailyLog.findOne({ userId, date });

      res.status(200).json({
        success: true,
        data: log || { userId, date, meals: [], totalMacrosLogged: { calories: 0, protein: 0, carbs: 0, fats: 0 } },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Deletes a meal log entry
   */
  static async deleteMeal(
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

      const { date, mealId } = req.body;
      if (!date || !mealId) {
        res.status(400).json({ error: 'Missing required parameters: date, mealId' });
        return;
      }

      if (mongoose.connection.readyState !== 1) {
        const log = offlineStore.getDailyLog(userId, date);
        if (!log) {
          res.status(404).json({ error: 'Daily log not found (offline mode)' });
          return;
        }

        log.meals = log.meals.filter((m: any) => m._id?.toString() !== mealId);
        const savedLog = offlineStore.saveDailyLog(userId, date, log);

        res.status(200).json({
          success: true,
          message: 'Meal log deleted successfully (offline mode)',
          data: savedLog,
        });
        return;
      }

      const log = await DailyLog.findOne({ userId, date });
      if (!log) {
        res.status(404).json({ error: 'Daily log not found' });
        return;
      }

      log.meals = log.meals.filter((m) => m._id?.toString() !== mealId);
      await log.save();

      res.status(200).json({
        success: true,
        message: 'Meal log deleted successfully',
        data: log,
      });
    } catch (error) {
      next(error);
    }
  }
}

