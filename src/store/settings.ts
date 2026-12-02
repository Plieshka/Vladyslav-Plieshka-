import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { appStorage } from '@/data/storage';
import i18n, { DEFAULT_LANGUAGE, type Language } from '@/i18n';

type SettingsState = {
  language: Language;
  setLanguage: (language: Language) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      setLanguage: (language) => {
        void i18n.changeLanguage(language);
        set({ language });
      },
    }),
    {
      name: 'settings.v1',
      storage: createJSONStorage(() => appStorage),
      onRehydrateStorage: () => (state) => {
        if (state) void i18n.changeLanguage(state.language);
      },
    },
  ),
);
