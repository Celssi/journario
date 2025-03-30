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

        // Show notification using the Service Worker
        if (Notification.permission === 'granted' && 'serviceWorker' in navigator) {
          navigator.serviceWorker.ready.then(registration => {
            registration.showNotification(payload.notification?.title || 'New Message', {
              body: payload.notification?.body,
              icon: '/icons/icon-192x192.png',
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
        }
      });

      return () => {
        unsubscribe();
      };
    }
  }, [user]);

  return null;
}
