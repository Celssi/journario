import Stripe from 'stripe';

import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/firebase-admin';
import { RATE_LIMITS, rateLimitMiddleware } from '@/lib/rateLimit';
import { SubscriptionStatus } from '@/models';

const APP_NAME = process.env.STRIPE_APP_NAME || 'journario';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-02-25.clover',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

interface SubscriptionWithPeriod extends Stripe.Subscription {
  current_period_end?: number;
  current_period_start?: number;
}

export async function POST(req: NextRequest) {
  // Apply rate limiting (more lenient for webhooks from Stripe)
  const rateLimitResponse = rateLimitMiddleware(req, RATE_LIMITS.webhook);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // Validate webhook secret exists
  if (!webhookSecret) {
    console.error('Webhook secret not configured');
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature') as string;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret as string);
    } catch (err) {
      console.error(`Webhook signature verification failed: ${err}`);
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
        if (process.env.NODE_ENV === 'development') {
          console.warn(`Unhandled Stripe webhook event type: ${event.type}`);
        }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}

async function isCustomerForThisApp(customerId: string): Promise<boolean> {
  try {
    const customer = await stripe.customers.retrieve(customerId);

    if ('deleted' in customer) {
      return false;
    }

    const appName = customer.metadata?.appName;

    if (appName !== APP_NAME) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(
          `Ignoring Stripe event for different app: expected appName=${APP_NAME}, got appName=${appName}`
        );
      }
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error checking customer appName metadata:', error);
    return false;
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

   // Ensure this event belongs to the current app (journario vs other apps sharing the same Stripe account)
  if (!(await isCustomerForThisApp(customerId))) {
    return;
  }

  try {
    const subscription = (await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ['latest_invoice'],
    })) as SubscriptionWithPeriod;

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

    // Ensure this event belongs to the current app
    if (!(await isCustomerForThisApp(customerId))) {
      return;
    }

    const userId = await getUserIdByCustomerId(customerId);
    const subWithPeriod = subscription as SubscriptionWithPeriod;

    if (!userId) {
      console.error('No user found with customer ID:', customerId);
      return;
    }

    // Determine subscription status
    let status = SubscriptionStatus.ACTIVE;
    let isPremium = true;

    if (subWithPeriod.status === 'active') {
      status = SubscriptionStatus.ACTIVE;
    } else if (subWithPeriod.status === 'canceled') {
      status = SubscriptionStatus.CANCELED;
      isPremium = false;
    } else if (subWithPeriod.status === 'past_due') {
      status = SubscriptionStatus.PAST_DUE;
      isPremium = false;
    } else if (subWithPeriod.status === 'unpaid') {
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
        subscriptionId: subWithPeriod.id,
        subscriptionStatus: status,
        isPremium,
        subscriptionUpdatedAt: Date.now(),
        subscriptionCurrentPeriodEnd: subWithPeriod.current_period_end,
        subscriptionCancelAtPeriodEnd: subWithPeriod.cancel_at_period_end,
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

    // Ensure this event belongs to the current app
    if (!(await isCustomerForThisApp(customerId))) {
      return;
    }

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
