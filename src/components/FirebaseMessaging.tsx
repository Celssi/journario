'use client';

import { getMessaging, onMessage } from 'firebase/messaging';

import { useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { auth } from '@/lib/firebase';
import { requestNotificationPermission, updateUserFcmToken } from '@/lib/firebase-messaging';

export function FirebaseMessaging() {
  const [user] = useAuthState(auth);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      // Register service worker for handling notifications
      navigator.serviceWorker
        .register('/firebase-messaging-sw.js')
        .then(registration => {
          console.log('Service Worker registered with scope:', registration.scope);
        })
        .catch(error => {
          console.error('Service Worker registration failed:', error);
        });
    }
  }, []);

  useEffect(() => {
    if (user) {
      // Request notification permission and update FCM token
      requestNotificationPermission()
        .then(deviceInfo => {
          if (deviceInfo) {
            updateUserFcmToken(user.uid, deviceInfo);
          }
        })
        .catch(error => {
          console.error('Error requesting notification permission:', error);
        });

      // Handle foreground messages
      const messaging = getMessaging();
      const unsubscribe = onMessage(messaging, payload => {
        console.log('Received foreground message:', payload);

        // Only show notification if the app is not visible/in focus
        // This prevents duplicate notifications with the service worker
        if (Notification.permission === 'granted' && 'serviceWorker' in navigator && document.visibilityState !== 'visible') {
          navigator.serviceWorker.ready.then(registration => {
            registration.showNotification(payload.notification?.title || 'New Message', {
              icon: '/icons/bell.png',
              badge: '/icons/icon-192x192.png',
              data: payload.data,
              tag: payload.data?.taskId || 'default',
              actions: [
                {
                  action: 'open',
                  title: 'Open Task',
                },
                {
                  action: 'complete',
                  title: 'Mark as Complete',
                },
              ],
            } as NotificationOptions);
          });
        } else if (document.visibilityState === 'visible') {
          // App is in foreground - you could handle this differently
          // For example, show an in-app toast notification instead
          console.log('App is in foreground, not showing notification');
        }
      });

      return () => {
        unsubscribe();
      };
    }
  }, [user]);

  return null;
}
