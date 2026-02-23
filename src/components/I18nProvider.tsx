'use client';

import { ReactNode, useEffect } from 'react';

import '../i18n/config';

interface I18nProviderProps {
  children: ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
  useEffect(() => {
    // This is just to ensure i18n is initialized
    // The actual initialization happens in the config file
  }, []);

  return <>{children}</>;
}
