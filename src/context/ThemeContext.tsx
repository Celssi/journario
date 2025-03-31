'use client';

import { ReactNode, createContext, useContext, useEffect, useState } from 'react';

import { Theme } from '@/models/theme';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

// Create a default value for the context
const defaultThemeContext: ThemeContextType = {
  theme: 'light',
  toggleTheme: () => {}, // No-op function as default
};

const ThemeContext = createContext<ThemeContextType>(defaultThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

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

  // Only run once the component is mounted to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);

    try {
      // Check if user has a theme preference in localStorage
      const storedTheme = localStorage.getItem('theme') as Theme | null;

      // If they have a preference, use that
      if (storedTheme && (storedTheme === 'light' || storedTheme === 'dark')) {
        setTheme(storedTheme);
        applyTheme(storedTheme);
      }
      // Otherwise, use their system preference
      else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const systemTheme = prefersDark ? 'dark' : 'light';
        setTheme(systemTheme);
        applyTheme(systemTheme);
      }
    } catch (error) {
      console.error('Error accessing localStorage:', error);
    }
  }, []);

  const toggleTheme = () => {
    if (!mounted) return;

    try {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      applyTheme(newTheme);
      localStorage.setItem('theme', newTheme);
    } catch (error) {
      console.error('Error accessing localStorage:', error);
    }
  };

  // Avoid rendering with incorrect theme to prevent hydration mismatch
  if (!mounted) {
    return <>{children}</>;
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
