'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { auth } from '@/lib/firebase';

export type PushNotificationState = {
  isSupported: boolean;
  isRegistered: boolean;
  isLoading: boolean;
  error: string | null;
  permission: NotificationPermission | null;
};

const defaultState: PushNotificationState = {
  isSupported: false,
  isRegistered: false,
  isLoading: false,
  error: null,
  permission: null,
};

const PushNotificationContext = createContext<{
  state: PushNotificationState;
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
}>({
  state: defaultState,
  subscribe: async () => false,
  unsubscribe: async () => false,
});

async function getServiceWorkerRegistration(timeoutMs = 10000): Promise<ServiceWorkerRegistration> {
  const readyPromise = navigator.serviceWorker.ready as Promise<ServiceWorkerRegistration>;

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('Service worker not ready. Please refresh the page and try again.'));
    }, timeoutMs);
  });

  return (await Promise.race([readyPromise, timeoutPromise])) as ServiceWorkerRegistration;
}

function requestPermissionWithTimeout(timeoutMs = 10000): Promise<NotificationPermission> {
  // Newer browsers: Promise-based API
  if (Notification.requestPermission.length === 0) {
    const permissionPromise = Notification.requestPermission();
    const timeoutPromise = new Promise<NotificationPermission>((_, reject) => {
      setTimeout(() => {
        reject(new Error('Notification permission request timed out. Please try again.'));
      }, timeoutMs);
    });
    return Promise.race([permissionPromise, timeoutPromise]) as Promise<NotificationPermission>;
  }

  // Older browsers (legacy callback API)
  return new Promise((resolve, reject) => {
    let settled = false;

    // Cast for legacy callback-style API
    (
      Notification.requestPermission as (
        callback: (permission: NotificationPermission) => void
      ) => void
    )((permission: NotificationPermission) => {
      if (settled) return;
      settled = true;
      resolve(permission);
    });

    setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('Notification permission request timed out. Please try again.'));
    }, timeoutMs);
  });
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushNotifications() {
  return useContext(PushNotificationContext);
}

export function PushNotificationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PushNotificationState>(() => ({
    ...defaultState,
    isSupported:
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window,
    permission:
      typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : null,
  }));

  const updateState = useCallback((updates: Partial<PushNotificationState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!state.isSupported) return false;
    if (Notification.permission === 'denied') {
      updateState({ permission: 'denied' });
      return false;
    }

    updateState({ isLoading: true, error: null });

    try {
      let permission: NotificationPermission = Notification.permission;
      if (permission !== 'granted') {
        permission = await requestPermissionWithTimeout();
        updateState({ permission });
      }
      if (permission !== 'granted') {
        return false;
      }

      const registration = await getServiceWorkerRegistration();
      const existing = await registration.pushManager.getSubscription();

      if (existing) {
        try {
          const user = auth.currentUser;
          if (user) {
            const idToken = await user.getIdToken();
            await fetch('/api/push/unregister', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
              },
              body: JSON.stringify({ endpoint: existing.endpoint }),
            });
          }
        } catch {
          // Ignore backend cleanup errors; we'll still unsubscribe locally
        }

        try {
          await existing.unsubscribe();
        } catch {
          // Ignore unsubscribe errors and try to resubscribe anyway
        }
      }

      const publicKey =
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!publicKey) {
        updateState({
          error: 'Push not configured',
        });
        return false;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      const user = auth.currentUser;
      if (!user) {
        return false;
      }

      const idToken = await user.getIdToken();
      const res = await fetch('/api/push/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(subscription.toJSON()),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));

        if (res.status === 409) {
          updateState({
            error:
              data.error ||
              'Notifications are already enabled on another device. Please disable them there first.',
          });
          return false;
        }

        throw new Error(data.error || 'Failed to register');
      }

      updateState({
        isRegistered: true,
        error: null,
      });
      return true;
    } catch (err) {
      updateState({
        error: err instanceof Error ? err.message : 'Failed to enable notifications',
      });
      return false;
    } finally {
      updateState({ isLoading: false });
    }
  }, [state.isSupported, updateState]);

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!state.isSupported) return false;

    updateState({ isLoading: true, error: null });

    try {
      const registration = await getServiceWorkerRegistration();
      const subscription = await registration.pushManager.getSubscription();
      const user = auth.currentUser;

      if (subscription && user) {
        const idToken = await user.getIdToken();
        await fetch('/api/push/unregister', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      }

      updateState({
        isRegistered: false,
        error: null,
        permission: Notification.permission,
      });
      return true;
    } catch (err) {
      updateState({
        error: err instanceof Error ? err.message : 'Failed to disable notifications',
      });
      return false;
    } finally {
      updateState({ isLoading: false });
    }
  }, [state.isSupported, updateState]);

  // Check if already subscribed (from SW)
  useEffect(() => {
    if (!state.isSupported) return;

    const check = async () => {
      try {
        const registration = await getServiceWorkerRegistration();
        const subscription = await registration.pushManager.getSubscription();
        updateState({
          isRegistered: !!subscription,
          permission: Notification.permission,
        });
      } catch {
        // Ignore
      }
    };

    const unsubscribe = auth.onAuthStateChanged(user => {
      if (user) {
        check();
      } else {
        updateState({
          isRegistered: false,
          permission: Notification.permission,
        });
      }
    });

    if (auth.currentUser) {
      check();
    }

    return () => unsubscribe();
  }, [state.isSupported, updateState]);

  const value = {
    state,
    subscribe,
    unsubscribe,
  };

  return (
    <PushNotificationContext.Provider value={value}>{children}</PushNotificationContext.Provider>
  );
}
