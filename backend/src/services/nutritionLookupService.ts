export interface INutritionItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export class NutritionLookupService {
  /**
   * Stubs nutrition lookup using exact keywords or barcode values
   */
  static async queryDatabase(query: string): Promise<INutritionItem | null> {
    const database: Record<string, INutritionItem> = {
      egg: { name: 'Boiled Egg (Large)', calories: 78, protein: 6, carbs: 0.6, fats: 5 },
      chicken: { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fats: 3.6 },
      rice: { name: 'Cooked White Rice (100g)', calories: 130, protein: 2.7, carbs: 28, fats: 0.3 },
      oats: { name: 'Oatmeal (100g cooked)', calories: 68, protein: 2.4, carbs: 12, fats: 1.4 },
    };

    const key = query.toLowerCase().trim();
    for (const k of Object.keys(database)) {
      if (key.includes(k)) {
        return database[k];
      }
    }
    return null;
  }
}
