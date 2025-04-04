'use client';

import { getMessaging, onMessage } from 'firebase/messaging';

import { useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { auth } from '@/lib/firebase';
import { requestNotificationPermission, updateUserFcmToken } from '@/lib/firebase-messaging';

// Helper function to check if the app is running as a PWA
const isPwa = () => {
  if (typeof window === 'undefined') return false;
  
  // Check if the app is in standalone mode (PWA installed)
  return window.matchMedia('(display-mode: standalone)').matches || 
         // iOS Safari has a non-standard 'standalone' property for PWAs
         (window.navigator as { standalone?: boolean }).standalone || 
         document.referrer.includes('android-app://');
};

export function FirebaseMessaging() {
  const [user] = useAuthState(auth);

  useEffect(() => {
    // Only register service worker if we're in a PWA context
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && isPwa()) {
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
    // Only handle notifications if user is logged in and app is a PWA
    if (user && isPwa()) {
      // Request notification permission and update FCM token
      requestNotificationPermission()
        .then(deviceInfo => {
          if (deviceInfo) {
            // Ensure the deviceType is set to 'pwa'
            const pwaDeviceInfo = { ...deviceInfo, deviceType: 'pwa' };
            updateUserFcmToken(user.uid, pwaDeviceInfo);
          }
        })
        .catch(error => {
          console.error('Error requesting notification permission:', error);
        });

      // Handle foreground messages
      const messaging = getMessaging();
      const unsubscribe = onMessage(messaging, payload => {
        console.log('Received foreground message in PWA:', payload);

        // Only show notification if the app is not visible/in focus
        // This prevents duplicate notifications with the service worker
        if (Notification.permission === 'granted' && 'serviceWorker' in navigator && document.visibilityState !== 'visible') {
          navigator.serviceWorker.ready.then(registration => {
            registration.showNotification(payload.notification?.title || 'New Message', {
              icon: '/icons/bell.png',
              badge: '/favicon.ico',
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
          console.log('PWA is in foreground, not showing notification');
        }
      });

      return () => {
        unsubscribe();
      };
    } else if (user && !isPwa()) {
      console.log('App is not running as a PWA, skipping notification setup');
    }
  }, [user]);

  return null;
}
