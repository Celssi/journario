import Stripe from 'stripe';

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/firebase-admin';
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

    if (!email) {
      return NextResponse.json({ error: 'Email not found' }, { status: 400 });
    }

    // Create or get Stripe customer scoped to this app.
    // Both apps share one Stripe account but need separate customers so that
    // a subscription in the other app doesn't trigger Stripe's "you already
    // have a subscription" guard on this app's checkout page.
    const APP_NAME = process.env.STRIPE_APP_NAME || 'journario';
    const customers = await stripe.customers.list({ email });

    // Prefer a customer explicitly tagged for this app.
    let customer = customers.data.find(
      c => !('deleted' in c) && c.metadata?.appName === APP_NAME
    ) as Stripe.Customer | undefined;

    if (!customer) {
      customer = await stripe.customers.create({
        email,
        metadata: {
          firebaseUID: userId,
          appName: APP_NAME,
        },
      });
    }

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      allow_promotion_codes: true,
      automatic_tax: {
        enabled: true,
      },
      customer_update: {
        address: 'auto',
      },
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/profile?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/pricing?canceled=true`,
      metadata: {
        firebaseUID: userId,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error creating checkout session' },
      { status: 500 }
    );
  }
}
