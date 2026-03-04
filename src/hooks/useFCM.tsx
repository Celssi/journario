'use client';

import { deleteToken, getToken } from 'firebase/messaging';

import React, { useCallback, useContext, useEffect, useState } from 'react';

import { auth } from '@/lib/firebase';
import { getMessagingSafe } from '@/lib/firebase-messaging';

const FCM_STORAGE_KEY = 'journario_fcm_token';
const FCM_OPTED_OUT_KEY = 'journario_fcm_opted_out';

export type FCMState = {
  isSupported: boolean;
  permission: NotificationPermission | null;
  isRegistered: boolean;
  isLoading: boolean;
  error: string | null;
  register: () => Promise<boolean>;
  unregister: () => Promise<boolean>;
};

const defaultState: FCMState = {
  isSupported: false,
  permission: null,
  isRegistered: false,
  isLoading: false,
  error: null,
  register: async () => false,
  unregister: async () => false,
};

const FCMContext = React.createContext<FCMState>(defaultState);

export function useFCMContext() {
  const context = useContext(FCMContext);
  return context ?? defaultState;
}

async function doRegister(): Promise<string | null> {
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  if (!vapidKey || typeof window === 'undefined') return null;

  const messaging = getMessagingSafe();
  if (!messaging) return null;

  let registration = await navigator.serviceWorker.getRegistration();
  if (!registration) {
    registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/',
    });
  }
  await navigator.serviceWorker.ready;

  let token: string | null = null;
  if (Notification.permission === 'granted') {
    token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });
  } else {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      token = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: registration,
      });
    }
  }

  return token;
}

export function FCMProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FCMState>(() => ({
    ...defaultState,
    isSupported:
      typeof window !== 'undefined' &&
      'Notification' in window &&
      'serviceWorker' in navigator,
    permission:
      typeof window !== 'undefined' && 'Notification' in window
        ? Notification.permission
        : null,
    isRegistered: false,
  }));

  const updateState = useCallback((updates: Partial<FCMState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const register = useCallback(async (): Promise<boolean> => {
    if (!state.isSupported) return false;
    if (Notification.permission === 'denied') return false;

    updateState({ isLoading: true, error: null });
    try {
      const user = auth.currentUser;
      if (!user) {
        updateState({ isLoading: false });
        return false;
      }

      if (typeof window !== 'undefined') {
        localStorage.removeItem(FCM_OPTED_OUT_KEY);
      }

      const token = await doRegister();
      if (!token) {
        const perm = Notification.permission;
        updateState({
          isLoading: false,
          permission: perm,
          error: (perm as string) === 'denied' ? 'denied' : null,
        });
        return false;
      }

      const idToken = await user.getIdToken();
      const res = await fetch('/api/fcm/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ token }),
      });

      if (!res.ok) {
        throw new Error('Failed to register');
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem(FCM_STORAGE_KEY, token);
      }

      updateState({
        isLoading: false,
        permission: 'granted',
        isRegistered: true,
        error: null,
      });
      return true;
    } catch (err) {
      console.warn('FCM registration failed:', err);
      updateState({
        isLoading: false,
        error: 'Failed to register for notifications',
      });
      return false;
    }
  }, [state.isSupported, updateState]);

  const unregister = useCallback(async (): Promise<boolean> => {
    if (!state.isSupported) return false;

    updateState({ isLoading: true, error: null });
    try {
      const user = auth.currentUser;
      const storedToken =
        typeof window !== 'undefined' ? localStorage.getItem(FCM_STORAGE_KEY) : null;

      if (user && storedToken) {
        const idToken = await user.getIdToken();
        await fetch('/api/fcm/unregister', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ token: storedToken }),
        });
      }

      if (typeof window !== 'undefined') {
        localStorage.removeItem(FCM_STORAGE_KEY);
        localStorage.setItem(FCM_OPTED_OUT_KEY, '1');
      }

      const messaging = getMessagingSafe();
      if (messaging) {
        try {
          await deleteToken(messaging);
        } catch {
          // Ignore - token may already be invalid
        }
      }

      updateState({
        isLoading: false,
        permission: Notification.permission,
        isRegistered: false,
        error: null,
      });
      return true;
    } catch (err) {
      console.warn('FCM unregister failed:', err);
      updateState({ isLoading: false, error: 'Failed to disable notifications' });
      return false;
    }
  }, [state.isSupported, updateState]);

  useEffect(() => {
    if (!state.isSupported || typeof window === 'undefined') return;

    const storedToken = localStorage.getItem(FCM_STORAGE_KEY);
    const optedOut = localStorage.getItem(FCM_OPTED_OUT_KEY);
    const permission = Notification.permission;

    setState(prev => ({
      ...prev,
      permission,
      isRegistered: !!(storedToken && permission === 'granted') && !optedOut,
    }));
  }, [state.isSupported]);

  useEffect(() => {
    if (!state.isSupported) return;

    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
    if (!vapidKey) return;

    const unsubscribe = auth.onAuthStateChanged(async user => {
      if (!user) return;
      if (localStorage.getItem(FCM_OPTED_OUT_KEY)) return;
      if (Notification.permission === 'denied') return;

      const storedToken = localStorage.getItem(FCM_STORAGE_KEY);
      if (storedToken) {
        setState(prev => ({ ...prev, isRegistered: true }));
        return;
      }

      try {
        const token = await doRegister();
        if (!token) return;

        const idToken = await user.getIdToken();
        const res = await fetch('/api/fcm/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ token }),
        });

        if (res.ok) {
          localStorage.setItem(FCM_STORAGE_KEY, token);
          setState(prev => ({
            ...prev,
            permission: 'granted',
            isRegistered: true,
          }));
        }
      } catch (err) {
        console.warn('FCM auto-registration failed:', err);
      }
    });

    return () => unsubscribe();
  }, [state.isSupported]);

  const value: FCMState = {
    ...state,
    register,
    unregister,
  };

  return <FCMContext.Provider value={value}>{children}</FCMContext.Provider>;
}
