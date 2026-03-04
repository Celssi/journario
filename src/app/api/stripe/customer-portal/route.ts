import Stripe from 'stripe';

import { NextRequest, NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';
import { RATE_LIMITS, rateLimitMiddleware } from '@/lib/rateLimit';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-02-25.clover',
});

export async function POST(request: NextRequest) {
  // Apply rate limiting
  const rateLimitResponse = rateLimitMiddleware(request, RATE_LIMITS.stripe);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  try {
    const { idToken } = await request.json();

    // Verify Firebase token
    const decodedToken = await auth.verifyIdToken(idToken);
    const userId = decodedToken.uid;
    const email = decodedToken.email;

    // Prefer the customerId stored in Firestore — it's always scoped to this
    // app, even when multiple apps share one Stripe account.
    let customerId: string | undefined;
    try {
      const userDoc = await db.collection('users').doc(userId).get();
      customerId = userDoc.data()?.customerId;
    } catch {
      // fall through to email-based lookup below
    }

    let customer: Stripe.Customer | undefined;

    if (customerId) {
      try {
        const retrieved = await stripe.customers.retrieve(customerId);
        if (!(retrieved as Stripe.DeletedCustomer).deleted) {
          customer = retrieved as Stripe.Customer;
        }
      } catch {
        // Customer not found in Stripe; fall back to email lookup
      }
    }

    if (!customer) {
      if (!email) {
        return NextResponse.json({ error: 'Email not found' }, { status: 400 });
      }
      const customers = await stripe.customers.list({ email });
      if (customers.data.length === 0) {
        return NextResponse.json({ error: 'No Stripe customer found' }, { status: 404 });
      }
      customer = customers.data[0] as Stripe.Customer;
    }

    // Create customer portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: customer.id,
      return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/profile`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Error creating customer portal session:', error);
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error creating customer portal session' },
      { status: 500 }
    );
  }
}
