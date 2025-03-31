'use client';

import { ReactNode, createContext } from 'react';

import {
  AnalyticsStore,
  ErrorStore,
  FormStore,
  JournalStore,
  SettingsStore,
  TagStore,
  TasksStore,
  UIStore,
  UserStore,
} from '@/stores';

// Create a type for the store context
interface StoreContextValue {
  analyticsStore: typeof AnalyticsStore;
  errorStore: typeof ErrorStore;
  formStore: typeof FormStore;
  journalStore: typeof JournalStore;
  settingsStore: typeof SettingsStore;
  tagStore: typeof TagStore;
  tasksStore: typeof TasksStore;
  uiStore: typeof UIStore;
  userStore: typeof UserStore;
}

// Create the context with a default value
const StoreContext = createContext<StoreContextValue | null>(null);

// Create a provider component
export function StoreProvider({ children }: { children: ReactNode }) {
  const storeValue: StoreContextValue = {
    analyticsStore: AnalyticsStore,
    errorStore: ErrorStore,
    formStore: FormStore,
    journalStore: JournalStore,
    settingsStore: SettingsStore,
    tagStore: TagStore,
    tasksStore: TasksStore,
    uiStore: UIStore,
    userStore: UserStore,
  };

  return <StoreContext.Provider value={storeValue}>{children}</StoreContext.Provider>;
}
