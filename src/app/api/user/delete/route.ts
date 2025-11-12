import Stripe from 'stripe';

import { NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
});

/**
 * Recursively deletes all documents in a collection
 */
async function deleteCollection(collectionPath: string, batchSize: number = 100): Promise<void> {
  const collectionRef = db.collection(collectionPath);
  const query = collectionRef.limit(batchSize);

  return new Promise<void>((resolve, reject) => {
    deleteQueryBatch(query, resolve, reject);
  });
}

async function deleteQueryBatch(
  query: FirebaseFirestore.Query,
  resolve: (value: void | PromiseLike<void>) => void,
  reject: (reason?: unknown) => void
) {
  try {
    const snapshot = await query.get();

    if (snapshot.size === 0) {
      resolve();
      return;
    }

    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();

    // Recurse if there might be more documents
    if (snapshot.size > 0) {
      process.nextTick(() => {
        deleteQueryBatch(query, resolve, reject);
      });
    } else {
      resolve();
    }
  } catch (error) {
    reject(error as Error);
  }
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();

    // Verify Firebase token
    const decodedToken = await auth.verifyIdToken(idToken);
    const userId = decodedToken.uid;

    // Get user's subscription ID from Firestore
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();

    // If user has an active subscription, cancel it
    if (userData?.subscriptionId) {
      try {
        await stripe.subscriptions.cancel(userData.subscriptionId);
      } catch (stripeError) {
        console.error('Error canceling Stripe subscription:', stripeError);
        // Continue with deletion even if Stripe cancellation fails
      }
    }

    // Delete all user's journal entries (subcollection)
    try {
      await deleteCollection(`users/${userId}/journal`);
    } catch (journalError) {
      console.error('Error deleting journal entries:', journalError);
    }

    // Delete all user's tasks (subcollection)
    try {
      await deleteCollection(`users/${userId}/tasks`);
    } catch (tasksError) {
      console.error('Error deleting tasks:', tasksError);
    }

    // Delete the user's main document from Firestore
    await db.collection('users').doc(userId).delete();

    // Delete the user from Firebase Auth
    await auth.deleteUser(userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Error deleting user' }, { status: 500 });
  }
}
