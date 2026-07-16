import { create } from 'zustand';

interface UserPrefsState {
  injuries: string[];
  bloodGroup: string;
  targetPhysiqueArchetypeId: string;
  currentWeight: number;
  targetWeight: number;
  
  // Biometrics
  age: number;
  height: number;
  baselineBodyFat: number;
  targetBodyFat: number;

  // New journey start date and preferred time windows
  journeyStartDate: string;
  breakfastTimeRange: string;
  lunchTimeRange: string;
  workoutTimeRange: string;
  dinnerTimeRange: string;

  setInjuries: (injuries: string[]) => void;
  setBloodGroup: (bloodGroup: string) => void;
  setTargetPhysiqueArchetypeId: (id: string) => void;
  setWeights: (current: number, target: number) => void;
  setBiometrics: (age: number, height: number, baselineFat: number, targetFat: number) => void;
  
  // Setters
  setJourneyStartDate: (date: string) => void;
  setTimeRanges: (breakfast: string, lunch: string, workout: string, dinner: string) => void;
  
  hydratePrefs: (prefs: Partial<UserPrefsState>) => void;
  resetPrefs: () => void;
}

const DEFAULT_PREFS = {
  injuries: [] as string[],
  bloodGroup: 'O+',
  targetPhysiqueArchetypeId: 'lean-athletic',
  currentWeight: 75,
  targetWeight: 70,
  age: 25,
  height: 175,
  baselineBodyFat: 18,
  targetBodyFat: 12,
  
  // Standard scheduling defaults
  journeyStartDate: new Date().toISOString().split('T')[0],
  breakfastTimeRange: '08:00 - 09:00',
  lunchTimeRange: '13:00 - 14:00',
  workoutTimeRange: '18:00 - 19:00',
  dinnerTimeRange: '20:30 - 21:30',
};

export const useUserPrefsStore = create<UserPrefsState>((set) => ({
  ...DEFAULT_PREFS,
  setInjuries: (injuries) => set({ injuries }),
  setBloodGroup: (bloodGroup) => set({ bloodGroup }),
  setTargetPhysiqueArchetypeId: (id) => set({ targetPhysiqueArchetypeId: id }),
  setWeights: (current, target) => set({ currentWeight: current, targetWeight: target }),
  setBiometrics: (age, height, baselineFat, targetFat) => set({
    age,
    height,
    baselineBodyFat: baselineFat,
    targetBodyFat: targetFat,
  }),
  
  setJourneyStartDate: (date) => set({ journeyStartDate: date }),
  setTimeRanges: (breakfast, lunch, workout, dinner) => set({
    breakfastTimeRange: breakfast,
    lunchTimeRange: lunch,
    workoutTimeRange: workout,
    dinnerTimeRange: dinner,
  }),
  
  hydratePrefs: (prefs) => set((state) => ({ ...state, ...prefs })),
  resetPrefs: () => set({ ...DEFAULT_PREFS }),
}));
