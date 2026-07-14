import { create } from 'zustand';

interface UIState {
  theme: 'light' | 'dark';
  activeTab: string;
  isPhotoUploadActive: boolean;
  isLogMealActive: boolean;
  toggleTheme: () => void;
  setActiveTab: (tab: string) => void;
  setPhotoUploadActive: (active: boolean) => void;
  setLogMealActive: (active: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'dark',
  activeTab: 'index',
  isPhotoUploadActive: false,
  isLogMealActive: false,
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setPhotoUploadActive: (active) => set({ isPhotoUploadActive: active }),
  setLogMealActive: (active) => set({ isLogMealActive: active }),
}));
