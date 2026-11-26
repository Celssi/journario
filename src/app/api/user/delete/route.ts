import type { QueryDocumentSnapshot } from 'firebase-admin/firestore';

import { NextRequest, NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';
import { RATE_LIMITS, rateLimitMiddleware } from '@/lib/rateLimit';

const BATCH_SIZE = 100;
const USER_SUBCOLLECTIONS = ['journal', 'tasks', 'tagPresets'] as const;

/**
 * Recursively delete a collection in batches (Firestore does not auto-delete subcollections)
 */
async function deleteCollection(collectionRef: ReturnType<typeof db.collection>): Promise<void> {
  const snapshot = await collectionRef.limit(BATCH_SIZE).get();
  if (snapshot.empty) return;

  const batch = db.batch();
  const docs: QueryDocumentSnapshot[] = snapshot.docs;
  for (const doc of docs) {
    batch.delete(doc.ref);
  }
  await batch.commit();

  if (snapshot.docs.length >= BATCH_SIZE) {
    await deleteCollection(collectionRef);
  }
}

export async function POST(request: NextRequest) {
  const rateLimitResponse = rateLimitMiddleware(request, RATE_LIMITS.user);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  try {
    const { idToken } = await request.json();

    const decodedToken = await auth.verifyIdToken(idToken);
    const userId = decodedToken.uid;
    const userRef = db.collection('users').doc(userId);

    await Promise.all(
      USER_SUBCOLLECTIONS.map(subName => deleteCollection(userRef.collection(subName)))
    );

    const feedToken = (await userRef.get()).data()?.calendarFeedToken;
    if (typeof feedToken === 'string' && feedToken) {
      await db.collection('calendarFeeds').doc(feedToken).delete();
    }

    await Promise.all([userRef.delete(), auth.deleteUser(userId)]);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error deleting user:', error);
    }
    return NextResponse.json({ code: 'internal' }, { status: 500 });
  }
}
