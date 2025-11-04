import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ThemeStore {
  isDark: boolean;
  toggleTheme: () => void;
  loadTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  isDark: true,
  
  toggleTheme: async () => {
    set((state) => {
      const newTheme = !state.isDark;
      AsyncStorage.setItem('theme', newTheme ? 'dark' : 'light');
      return { isDark: newTheme };
    });
  },
  
  loadTheme: async () => {
    const savedTheme = await AsyncStorage.getItem('theme');
    if (savedTheme) {
      set({ isDark: savedTheme === 'dark' });
    }
  },
}));

export const getThemeColors = (isDark: boolean) => ({
  background: isDark ? '#0a0a0a' : '#FFFFFF',
  surface: isDark ? '#1F2937' : '#F3F4F6',
  border: isDark ? '#374151' : '#E5E7EB',
  text: isDark ? '#FFFFFF' : '#111827',
  textSecondary: isDark ? '#9CA3AF' : '#6B7280',
  primary: '#8B5CF6',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
});
