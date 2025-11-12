import { getAnalytics, isSupported } from 'firebase/analytics';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
};

let _app: FirebaseApp | null = null;
let _db: Firestore | null = null;
let _auth: Auth | null = null;

function initializeFirebase() {
  if (_app) return _app;

  try {
    // Check if we have the required config (not empty strings)
    if (!firebaseConfig.apiKey || firebaseConfig.apiKey === '' ||
        !firebaseConfig.projectId || firebaseConfig.projectId === '' ||
        !firebaseConfig.appId || firebaseConfig.appId === '') {
      if (typeof window === 'undefined') {
        // Silently skip during build
      } else {
        console.warn('Firebase config incomplete, skipping initialization');
      }
      return null;
    }

    const apps = getApps();
    _app = apps.length === 0 ? initializeApp(firebaseConfig) : apps[0];
    _db = getFirestore(_app);
    _auth = getAuth(_app);
    return _app;
  } catch (error) {
    // Silent fail during build
    if (typeof window === 'undefined') {
      // Silently skip during build
    } else {
      console.error('Error initializing Firebase:', error);
    }
    return null;
  }
}

// Lazy getters
export const app = new Proxy({} as FirebaseApp, {
  get: function(_target, prop) {
    if (!_app) {
      const initialized = initializeFirebase();
      if (!initialized) {
        // Return undefined during build when Firebase is not available
        return undefined;
      }
    }
    return (_app as any)[prop];
  },
});

export const db = new Proxy({} as Firestore, {
  get: function(_target, prop) {
    if (!_db) {
      const initialized = initializeFirebase();
      if (!initialized) {
        // Return undefined during build when Firebase is not available
        return undefined;
      }
    }
    return (_db as any)[prop];
  },
});

export const auth = new Proxy({} as Auth, {
  get: function(_target, prop) {
    if (!_auth) {
      const initialized = initializeFirebase();
      if (!initialized) {
        // Return undefined during build when Firebase is not available
        return undefined;
      }
    }
    return (_auth as any)[prop];
  },
});

// Initialize Analytics
let analytics = null;
if (typeof window !== 'undefined') {
  isSupported().then(yes => {
    if (yes) {
      const firebaseApp = initializeFirebase();
      if (firebaseApp) {
        analytics = getAnalytics(firebaseApp);
      }
    }
  });
}

export { analytics };
