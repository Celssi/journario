import Stripe from 'stripe';

import { NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
});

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
      await stripe.subscriptions.cancel(userData.subscriptionId);
    }

    // Delete the user's data from Firestore
    await db.collection('users').doc(userId).delete();

    // Delete the user from Firebase Auth
    await auth.deleteUser(userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Error deleting user' }, { status: 500 });
  }
}
