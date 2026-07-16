export class OfflineStore {
  private users = new Map<string, any>();
  private transformations: any[] = [];
  private dailyLogs = new Map<string, any>();

  // User methods
  getUser(userId: string) {
    return this.users.get(userId) || null;
  }

  upsertUser(userId: string, email: string, data: any) {
    const existing = this.users.get(userId) || { supabaseId: userId, email, createdAt: new Date() };
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date()
    };
    this.users.set(userId, updated);
    return updated;
  }

  // Transformation methods
  getLatestTransformation(userId: string) {
    const userPlans = this.transformations
      .filter(p => p.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return userPlans[0] || null;
  }

  saveTransformation(userId: string, data: any) {
    const newPlan = {
      _id: 'mock-plan-' + Math.random().toString(36).substr(2, 9),
      userId,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.transformations.push(newPlan);
    return newPlan;
  }

  // DailyLog methods
  getDailyLog(userId: string, date: string) {
    const key = `${userId}:${date}`;
    return this.dailyLogs.get(key) || null;
  }

  saveDailyLog(userId: string, date: string, data: any) {
    const key = `${userId}:${date}`;
    const existing = this.dailyLogs.get(key) || {
      _id: 'mock-log-' + Math.random().toString(36).substr(2, 9),
      userId,
      date,
      meals: [],
      totalMacrosLogged: { calories: 0, protein: 0, carbs: 0, fats: 0 },
      createdAt: new Date()
    };

    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date()
    };

    // Calculate aggregated macros like pre-save hook
    const aggregated = { calories: 0, protein: 0, carbs: 0, fats: 0 };
    for (const meal of updated.meals) {
      const macros = meal.corrected && meal.userOverriddenMacros ? meal.userOverriddenMacros : meal.estimatedMacros;
      aggregated.calories += macros.calories || 0;
      aggregated.protein += macros.protein || 0;
      aggregated.carbs += macros.carbs || 0;
      aggregated.fats += macros.fats || 0;
    }
    updated.totalMacrosLogged = aggregated;

    this.dailyLogs.set(key, updated);
    return updated;
  }
}

export const offlineStore = new OfflineStore();
