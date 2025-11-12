import Stripe from 'stripe';

import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/firebase-admin';
import { SubscriptionStatus } from '@/models';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature') as string;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret as string);
    } catch (err) {
      console.error('Webhook signature verification failed:', err instanceof Error ? err.message : err);
      return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 });
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutSessionCompleted(session);
        break;
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}

/**
 * Handle checkout.session.completed event
 */
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const firebaseUID = session.metadata?.firebaseUID;
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  if (!firebaseUID) {
    console.error('No firebaseUID found in session metadata');
    return;
  }

  try {
    // Get subscription details from Stripe
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);

    // Update user subscription in Firestore
    const userRef = db.collection('users').doc(firebaseUID);

    // First check if the document exists
    const doc = await userRef.get();
    if (!doc.exists) {
      console.error('User document does not exist:', firebaseUID);
      // Create a new document with basic fields
      await userRef.set({
        createdAt: new Date(),
        isPremium: false,
        subscriptionStatus: SubscriptionStatus.FREE,
        subscriptionUpdatedAt: Date.now(),
      });
    }

    // Now update with subscription data
    await userRef.set(
      {
        customerId,
        subscriptionId,
        isPremium: true,
        subscriptionStatus: SubscriptionStatus.ACTIVE,
        subscriptionUpdatedAt: Date.now(),
        subscriptionCurrentPeriodEnd: subscription.current_period_end,
        subscriptionCancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Error updating subscription after checkout:', error);
  }
}

async function getUserIdByCustomerId(customerId: string): Promise<string | undefined> {
  try {
    const querySnapshot = await db
      .collection('users')
      .where('customerId', '==', customerId)
      .limit(1)
      .get();

    if (querySnapshot.empty) {
      console.error('No user found with customer ID:', customerId);
      return undefined;
    }

    return querySnapshot.docs[0].id;
  } catch (error) {
    console.error('Error finding user by customer ID:', error);
    return undefined;
  }
}

/**
 * Handle customer.subscription.updated event
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  try {
    const customerId = subscription.customer as string;
    const userId = await getUserIdByCustomerId(customerId);

    if (!userId) {
      console.error('No user found with customer ID:', customerId);
      return;
    }

    // Determine subscription status
    let status = SubscriptionStatus.ACTIVE;
    let isPremium = true;

    if (subscription.status === 'active') {
      status = SubscriptionStatus.ACTIVE;
    } else if (subscription.status === 'canceled') {
      status = SubscriptionStatus.CANCELED;
      isPremium = false;
    } else if (subscription.status === 'past_due') {
      status = SubscriptionStatus.PAST_DUE;
      isPremium = false;
    } else if (subscription.status === 'unpaid') {
      status = SubscriptionStatus.UNPAID;
      isPremium = false;
    }

    // Update user subscription in Firestore
    const userRef = db.collection('users').doc(userId);

    // First check if the document exists
    const doc = await userRef.get();
    if (!doc.exists) {
      console.error('User document does not exist:', userId);
      // Create a new document with basic fields
      await userRef.set({
        createdAt: new Date(),
        isPremium: false,
        subscriptionStatus: SubscriptionStatus.FREE,
        subscriptionUpdatedAt: Date.now(),
      });
    }

    // Now update with subscription data
    await userRef.set(
      {
        subscriptionId: subscription.id,
        subscriptionStatus: status,
        isPremium,
        subscriptionUpdatedAt: Date.now(),
        subscriptionCurrentPeriodEnd: subscription.current_period_end,
        subscriptionCancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Error updating subscription:', error);
  }
}

/**
 * Handle customer.subscription.deleted event
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  try {
    const customerId = subscription.customer as string;
    const userId = await getUserIdByCustomerId(customerId);

    if (!userId) {
      console.error('No user found with customer ID:', customerId);
      return;
    }

    // Update user subscription in Firestore
    const userRef = db.collection('users').doc(userId);

    // First check if the document exists
    const doc = await userRef.get();
    if (!doc.exists) {
      console.error('User document does not exist:', userId);
      // Create a new document with basic fields
      await userRef.set({
        createdAt: new Date(),
        isPremium: false,
        subscriptionStatus: SubscriptionStatus.FREE,
        subscriptionUpdatedAt: Date.now(),
      });
    }

    // Now update with subscription data
    await userRef.set(
      {
        subscriptionStatus: SubscriptionStatus.FREE,
        isPremium: false,
        subscriptionUpdatedAt: Date.now(),
        subscriptionCancelAtPeriodEnd: false,
        subscriptionCurrentPeriodEnd: null,
        subscriptionId: null,
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Error handling subscription deletion:', error);
  }
}
