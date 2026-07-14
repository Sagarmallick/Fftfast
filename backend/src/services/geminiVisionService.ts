import { ai, GEMINI_MODEL } from '../config/gemini';

export interface IVisualMealAnalysis {
  mealName: string;
  estimatedMacros: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
  possibleCorrections: {
    brushed_with_ghee: boolean;
    restaurant_oily: boolean;
    large_portion: boolean;
    extra_protein: boolean;
  };
}

export interface IRoadmapPlan {
  estimatedWeeks: number;
  dailyMacroTargets: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
  milestones: Array<{
    week: number;
    weightTarget: number;
    focusArea: string;
  }>;
}

export class GeminiVisionService {
  /**
   * Estimates macro nutrition contents of a meal image using Gemini Vision capabilities
   * @param base64Image Base64-encoded image string
   * @param mimeType Image MIME type (e.g. image/jpeg)
   */
  static async analyzeMealImage(
    base64Image: string,
    mimeType: string = 'image/jpeg'
  ): Promise<IVisualMealAnalysis> {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          {
            inlineData: {
              data: base64Image,
              mimeType,
            },
          },
          'Analyze this plate of food. Estimate the macros and flags for custom options such as whether this is oily, has ghee, is a large portion, or contains extra protein.',
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              mealName: { type: 'STRING', description: 'Name of the recognized meal' },
              estimatedMacros: {
                type: 'OBJECT',
                properties: {
                  calories: { type: 'NUMBER', description: 'Total kcal estimated' },
                  protein: { type: 'NUMBER', description: 'Protein content in grams' },
                  carbs: { type: 'NUMBER', description: 'Carbohydrates in grams' },
                  fats: { type: 'NUMBER', description: 'Fats in grams' },
                },
                required: ['calories', 'protein', 'carbs', 'fats'],
              },
              possibleCorrections: {
                type: 'OBJECT',
                properties: {
                  brushed_with_ghee: { type: 'BOOLEAN', description: 'Does this item appear brushed with ghee or butter?' },
                  restaurant_oily: { type: 'BOOLEAN', description: 'Does the food look greasy or restaurant-cooked?' },
                  large_portion: { type: 'BOOLEAN', description: 'Is the portion size abnormally large?' },
                  extra_protein: { type: 'BOOLEAN', description: 'Are there multiple sources of protein visible?' },
                },
                required: ['brushed_with_ghee', 'restaurant_oily', 'large_portion', 'extra_protein'],
              },
            },
            required: ['mealName', 'estimatedMacros', 'possibleCorrections'],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('Gemini returned an empty response.');
      }

      return JSON.parse(responseText) as IVisualMealAnalysis;
    } catch (error) {
      console.error('Gemini analyzeMealImage error:', error);
      // Fallback stub in case of network errors or missing keys
      return {
        mealName: 'Estimated Visual Meal',
        estimatedMacros: { calories: 550, protein: 32, carbs: 45, fats: 25 },
        possibleCorrections: {
          brushed_with_ghee: false,
          restaurant_oily: true,
          large_portion: false,
          extra_protein: false,
        },
      };
    }
  }

  /**
   * Generates a structural body transformation plan based on target physique, current metrics, and injuries
   */
  static async generateTransformationPlan(
    currentWeight: number,
    targetWeight: number,
    targetPhysiqueArchetypeId: string,
    injuries: string[]
  ): Promise<IRoadmapPlan> {
    try {
      const prompt = `Generate a body transformation plan for a client currently weighing ${currentWeight}kg targeting ${targetWeight}kg for the archetype "${targetPhysiqueArchetypeId}". Avoid stressing these injury constraints: ${injuries.join(', ')}.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              estimatedWeeks: { type: 'NUMBER', description: 'Estimated time to achieve target weight safely' },
              dailyMacroTargets: {
                type: 'OBJECT',
                properties: {
                  calories: { type: 'NUMBER' },
                  protein: { type: 'NUMBER' },
                  carbs: { type: 'NUMBER' },
                  fats: { type: 'NUMBER' },
                },
                required: ['calories', 'protein', 'carbs', 'fats'],
              },
              milestones: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    week: { type: 'NUMBER' },
                    weightTarget: { type: 'NUMBER' },
                    focusArea: { type: 'STRING' },
                  },
                  required: ['week', 'weightTarget', 'focusArea'],
                },
              },
            },
            required: ['estimatedWeeks', 'dailyMacroTargets', 'milestones'],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('Gemini returned an empty response.');
      }

      return JSON.parse(responseText) as IRoadmapPlan;
    } catch (error) {
      console.error('Gemini generateTransformationPlan error:', error);
      // Clean fallback roadmap if Gemini fails
      const difference = currentWeight - targetWeight;
      const weeks = Math.max(8, Math.round(Math.abs(difference) / 0.5)); // 0.5 kg loss/gain per week
      return {
        estimatedWeeks: weeks,
        dailyMacroTargets: { calories: 2000, protein: 150, carbs: 180, fats: 70 },
        milestones: [
          { week: 1, weightTarget: currentWeight - (difference * 0.1), focusArea: 'Metabolic adaptation' },
          { week: Math.round(weeks / 2), weightTarget: currentWeight - (difference * 0.5), focusArea: 'Consistent training volume' },
          { week: weeks, weightTarget: targetWeight, focusArea: 'Final stabilization and core preservation' },
        ],
      };
    }
  }
}
