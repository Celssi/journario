import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { getMessaging, getToken } from 'firebase/messaging';

import { app, db } from './firebase';

const getMessagingInstance = () => {
  return getMessaging(app);
};

const isPWA = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches ||
         (window.navigator as { standalone?: boolean }).standalone ||
         document.referrer.includes('android-app://');
};

export const requestNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const messaging = getMessagingInstance();
      const token = await getToken(messaging, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
      });

      if (token) {
        const deviceInfo = {
          token,
          deviceType: isPWA() ? 'pwa' : 'browser',
          lastActive: new Date().toISOString(),
        };
        return deviceInfo;
      }
    }
    return null;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return null;
  }
};

export const updateUserFcmToken = async (
  userId: string,
  deviceInfo: { token: string; deviceType: string; lastActive: string }
) => {
  try {
    // Get current user document
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      throw new Error('User document not found');
    }

    const userData = userDoc.data();
    const currentTokens = userData.fcmTokens || [];

    // Remove any existing token for this device type
    const updatedTokens = currentTokens.filter(
      (device: { deviceType: string }) => device.deviceType !== deviceInfo.deviceType
    );

    // Add the new token
    updatedTokens.push(deviceInfo);

    // Update user document with the new tokens array
    await updateDoc(doc(db, 'users', userId), {
      fcmTokens: updatedTokens,
    });

    console.log('FCM token updated successfully');
  } catch (error) {
    console.error('Error updating FCM token:', error);
  }
};
