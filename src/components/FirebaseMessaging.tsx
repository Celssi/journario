'use client';

import { useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { auth } from '@/lib/firebase';
import { requestNotificationPermission, updateUserFcmToken, initializeFirebaseMessaging } from '@/lib/firebase-messaging';

export function FirebaseMessaging() {
  const [user] = useAuthState(auth);

  useEffect(() => {
    if (typeof window !== 'undefined' && user) {
      const setupNotifications = async () => {
        try {
          // Initialize Firebase Messaging
          await initializeFirebaseMessaging();
          
          // Request notification permission and get FCM token
          const fcmToken = await requestNotificationPermission();
          
          if (fcmToken) {
            // Update the user's FCM token in Firestore
            await updateUserFcmToken(user.uid, fcmToken);
          }
        } catch (error) {
          console.error('Error setting up notifications:', error);
        }
      };

      setupNotifications();
    }
  }, [user]);

  return null;
}
