import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function initializeFirebaseAdmin() {
  const apps = getApps();

  if (apps.length > 0) {
    return true; // Already initialized
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('Firebase Admin credentials not available');
    return false;
  }

  try {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    return true;
  } catch (error) {
    console.error('Error initializing Firebase Admin:', error);
    return false;
  }
}

// Lazy getters that initialize Firebase only when accessed
export const auth = new Proxy({} as ReturnType<typeof getAuth>, {
  get: function(_target, prop) {
    const initialized = initializeFirebaseAdmin();
    if (!initialized) {
      // Return undefined during build when Firebase Admin is not available
      return undefined;
    }
    const authInstance = getAuth();
    return (authInstance as any)[prop];
  },
});

export const db = new Proxy({} as ReturnType<typeof getFirestore>, {
  get: function(_target, prop) {
    const initialized = initializeFirebaseAdmin();
    if (!initialized) {
      // Return undefined during build when Firebase Admin is not available
      return undefined;
    }
    const dbInstance = getFirestore();
    return (dbInstance as any)[prop];
  },
});
