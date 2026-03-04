import Stripe from 'stripe';

import { NextRequest, NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';
import { RATE_LIMITS, rateLimitMiddleware } from '@/lib/rateLimit';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-02-25.clover',
});

const BATCH_SIZE = 100;

/**
 * Recursively delete a collection in batches (Firestore does not auto-delete subcollections)
 */
async function deleteCollection(
  collectionRef: ReturnType<typeof db.collection>
): Promise<void> {
  const snapshot = await collectionRef.limit(BATCH_SIZE).get();
  if (snapshot.empty) return;

  const batch = db.batch();
  snapshot.docs.forEach(doc => batch.delete(doc.ref));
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

    const userDoc = await userRef.get();
    const userData = userDoc.data();

    if (userData?.subscriptionId) {
      try {
        await stripe.subscriptions.cancel(userData.subscriptionId);
      } catch (stripeError) {
        console.error('Error canceling Stripe subscription during account deletion:', stripeError);
        // Continue with deletion - user is informed; consider surfacing partial failure
        // or having support clean up orphaned subscription
      }
    }

    // Delete subcollections first (journal, tasks, tags)
    const subcollections = ['journal', 'tasks', 'tags'];
    for (const subName of subcollections) {
      const subRef = userRef.collection(subName);
      await deleteCollection(subRef);
    }

    await userRef.delete();
    await auth.deleteUser(userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error deleting user:', error);
    }
    return NextResponse.json({ error: 'Error deleting user' }, { status: 500 });
  }
}
