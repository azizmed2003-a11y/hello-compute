import { create } from 'zustand';
import { Language } from '../constants/translations';

interface LanguageStore {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const useLanguageStore = create<LanguageStore>()((set) => ({
  language: 'ar',
  setLanguage: (language) => set({ language }),
}));