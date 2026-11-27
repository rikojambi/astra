import { create } from 'zustand';
import type { Locale } from '@/types';
import { db } from '@/lib/db/schema';
import { seedDatabase } from '@/lib/db/seed';

interface AppState {
  ready: boolean;
  theme: 'dark' | 'light';
  language: Locale;
  largeTouchTargets: boolean;
  searchOpen: boolean;
  initialize: () => Promise<void>;
  setTheme: (theme: 'dark' | 'light') => Promise<void>;
  setLanguage: (language: Locale) => Promise<void>;
  setLargeTouchTargets: (value: boolean) => Promise<void>;
  setSearchOpen: (value: boolean) => void;
}

function applyTheme(theme: 'dark' | 'light'): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  theme: 'dark',
  language: 'id',
  largeTouchTargets: false,
  searchOpen: false,
  initialize: async () => {
    try {
      await seedDatabase();
      const settings = await db.app_settings.get('default');
      if (settings) {
        set({ theme: settings.theme, language: settings.language, largeTouchTargets: settings.largeTouchTargets });
        applyTheme(settings.theme);
      }
    } finally {
      set({ ready: true });
    }
  },
  setTheme: async (theme) => {
    applyTheme(theme);
    set({ theme });
    await db.app_settings.update('default', { theme, updatedAt: new Date().toISOString() });
  },
  setLanguage: async (language) => {
    set({ language });
    await db.app_settings.update('default', { language, updatedAt: new Date().toISOString() });
  },
  setLargeTouchTargets: async (largeTouchTargets) => {
    document.documentElement.classList.toggle('large-touch', largeTouchTargets);
    set({ largeTouchTargets });
    await db.app_settings.update('default', { largeTouchTargets, updatedAt: new Date().toISOString() });
  },
  setSearchOpen: (searchOpen) => set({ searchOpen }),
}));
