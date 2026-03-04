'use client';

import { getToken } from 'firebase/messaging';

import { useEffect } from 'react';

import { auth } from '@/lib/firebase';
import { getMessagingSafe } from '@/lib/firebase-messaging';

export function useFCM() {
  useEffect(() => {
    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
    if (!vapidKey || typeof window === 'undefined') return;

    const registerToken = async () => {
      const user = auth.currentUser;
      if (!user) return;

      // Check if notifications are supported
      if (!('Notification' in window) || !('serviceWorker' in navigator)) return;
      if (Notification.permission === 'denied') return;

      const messaging = getMessagingSafe();
      if (!messaging) return;

      try {
        let token: string | null = null;

        let registration = await navigator.serviceWorker.getRegistration();
        if (!registration) {
          registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
            scope: '/',
          });
        }
        await navigator.serviceWorker.ready;

        if (Notification.permission === 'granted') {
          token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
        } else {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            token = await getToken(messaging, {
              vapidKey,
              serviceWorkerRegistration: registration,
            });
          }
        }

        if (token) {
          const idToken = await user.getIdToken();
          await fetch('/api/fcm/register', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ token }),
          });
        }
      } catch (err) {
        console.warn('FCM registration failed:', err);
      }
    };

    const unsubscribe = auth.onAuthStateChanged(user => {
      if (user) {
        registerToken();
      }
    });

    return () => unsubscribe();
  }, []);
}
