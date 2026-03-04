import { getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);
const auth = getAuth(app);

// Defer Firebase Analytics to avoid blocking LCP (~750ms improvement)
let analytics: import('firebase/analytics').Analytics | null = null;
function initAnalytics() {
  if (typeof window === 'undefined' || analytics) return;
  const idleCallback =
    typeof requestIdleCallback !== 'undefined'
      ? requestIdleCallback
      : (cb: () => void) => setTimeout(cb as () => void, 1);
  idleCallback(() => {
    import('firebase/analytics').then(({ getAnalytics, isSupported }) => {
      isSupported().then(yes => {
        if (yes) {
          analytics = getAnalytics(app);
        }
      });
    });
  });
}
if (typeof window !== 'undefined') {
  initAnalytics();
}

export { app, db, auth, analytics, initAnalytics };
