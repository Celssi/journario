import { getMessaging, getToken } from 'firebase/messaging';

import { app } from './firebase';

let messaging: ReturnType<typeof getMessaging> | null = null;

const getMessagingInstance = () => {
  if (typeof window !== 'undefined' && !messaging) {
    messaging = getMessaging(app);
  }
  return messaging;
};

export const requestNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const messaging = getMessagingInstance();
      if (!messaging) return null;

      return await getToken(messaging, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
      });
    }
    return null;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return null;
  }
};

export const initializeFirebaseMessaging = async () => {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
      console.log('Service Worker registered:', registration);

      // Listen for messages from the service worker
      navigator.serviceWorker.addEventListener('message', event => {
        if (event.data.type === 'COMPLETE_TASK') {
          // Handle task completion
          const taskId = event.data.taskId;
          // You can implement the task completion logic here
          console.log('Task completed:', taskId);
        }
      });
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }
};
