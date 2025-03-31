import { makeAutoObservable } from 'mobx';

const LOCAL_STORAGE_KEY = 'journario_settings';

interface Settings {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: boolean;
  weekStartsOn: number; // 0 for Sunday, 1 for Monday, etc.
  defaultTaskPriority: 'low' | 'medium' | 'high';
  [key: string]: unknown; // Allow for custom settings
}

const defaultSettings: Settings = {
  theme: 'system',
  language: 'en',
  notifications: true,
  weekStartsOn: 1, // Monday
  defaultTaskPriority: 'medium',
};

class SettingsStoreClass {
  settings: Settings;

  constructor() {
    // Load settings from localStorage or use defaults
    this.settings = this.loadSettings();
    makeAutoObservable(this);
  }

  private loadSettings(): Settings {
    if (typeof window === 'undefined') {
      return defaultSettings;
    }

    const savedSettings = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        return { ...defaultSettings, ...parsedSettings };
      } catch (error) {
        console.error('Failed to parse settings from localStorage:', error);
        return defaultSettings;
      }
    }
    return defaultSettings;
  }

  private saveSettings() {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(this.settings));
    }
  }

  // Update a single setting
  updateSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
    this.settings[key] = value;
    this.saveSettings();
  }

  // Theme-specific helpers
  get theme() {
    return this.settings.theme;
  }

  setTheme(theme: 'light' | 'dark' | 'system') {
    this.updateSetting('theme', theme);
  }
}

const SettingsStore = new SettingsStoreClass();
export default SettingsStore;
