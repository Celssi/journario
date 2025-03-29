'use client';

import { useEffect } from 'react';

import { initializeFirebaseMessaging } from '@/lib/firebase-messaging';

export function FirebaseMessaging() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      initializeFirebaseMessaging();
    }
  }, []);

  return null;
}
