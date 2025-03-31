'use client';

import { observer } from 'mobx-react-lite';

import { ReactNode, createContext, useContext, useEffect, useState } from 'react';

import { Theme } from '@/models/theme';
import { SettingsStore } from '@/stores';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

// Create a default value for the context
const defaultThemeContext: ThemeContextType = {
  theme: 'light',
  toggleTheme: () => {}, // No-op function as default
  setTheme: () => {}, // No-op function as default
};

const ThemeContext = createContext<ThemeContextType>(defaultThemeContext);

export const ThemeProvider = observer(({ children }: { children: ReactNode }) => {
  const [mounted, setMounted] = useState(false);

  // Get theme from SettingsStore
  const theme =
    SettingsStore.theme === 'system'
      ? typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : (SettingsStore.theme as Theme);

  // Function to apply theme to DOM
  const applyTheme = (newTheme: Theme) => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (newTheme === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.add('light');
        root.classList.remove('dark');
      }
    }
  };

  // Apply the theme when it changes
  useEffect(() => {
    if (mounted) {
      applyTheme(theme);
    }
  }, [theme, mounted]);

  // Listen to system theme changes if theme is set to 'system'
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = () => {
      if (SettingsStore.theme === 'system') {
        const systemTheme = mediaQuery.matches ? 'dark' : 'light';
        applyTheme(systemTheme);
      }
    };

    mediaQuery.addEventListener('change', handleChange);

    // Initial check
    if (SettingsStore.theme === 'system') {
      const systemTheme = mediaQuery.matches ? 'dark' : 'light';
      applyTheme(systemTheme);
    }

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // Only run once the component is mounted to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    if (!mounted) return;
    const newTheme = theme === 'light' ? 'dark' : 'light';
    SettingsStore.setTheme(newTheme);
  };

  const setTheme = (newTheme: Theme | 'system') => {
    if (!mounted) return;
    SettingsStore.setTheme(newTheme);
  };

  // Avoid rendering with incorrect theme to prevent hydration mismatch
  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
});

export function useTheme() {
  return useContext(ThemeContext);
}
