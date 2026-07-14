import { create } from 'zustand';

interface UserPrefsState {
  injuries: string[];
  bloodGroup: string;
  targetPhysiqueArchetypeId: string;
  currentWeight: number;
  targetWeight: number;
  setInjuries: (injuries: string[]) => void;
  setBloodGroup: (bloodGroup: string) => void;
  setTargetPhysiqueArchetypeId: (id: string) => void;
  setWeights: (current: number, target: number) => void;
  resetPrefs: () => void;
}

const DEFAULT_PREFS = {
  injuries: [] as string[],
  bloodGroup: 'O+',
  targetPhysiqueArchetypeId: 'lean-athletic',
  currentWeight: 75,
  targetWeight: 70,
};

export const useUserPrefsStore = create<UserPrefsState>((set) => ({
  ...DEFAULT_PREFS,
  setInjuries: (injuries) => set({ injuries }),
  setBloodGroup: (bloodGroup) => set({ bloodGroup }),
  setTargetPhysiqueArchetypeId: (id) => set({ targetPhysiqueArchetypeId: id }),
  setWeights: (current, target) => set({ currentWeight: current, targetWeight: target }),
  resetPrefs: () => set({ ...DEFAULT_PREFS }),
}));
