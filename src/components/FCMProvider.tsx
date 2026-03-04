'use client';

import { FCMProvider as FCMProviderInner } from '@/hooks/useFCM';

export function FCMProvider({ children }: { children: React.ReactNode }) {
  return <FCMProviderInner>{children}</FCMProviderInner>;
}
