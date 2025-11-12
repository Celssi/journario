import Stripe from 'stripe';

import { NextResponse } from 'next/server';

import { auth } from '@/lib/firebase-admin';
import { isValidIdToken, validateRequiredFields } from '@/lib/validation';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate required fields
    const fieldErrors = validateRequiredFields(body, ['idToken']);
    if (fieldErrors.length > 0) {
      return NextResponse.json({ error: 'Missing required fields', fields: fieldErrors }, { status: 400 });
    }

    const { idToken } = body;

    // Validate idToken format
    if (!isValidIdToken(idToken)) {
      return NextResponse.json({ error: 'Invalid authentication token' }, { status: 400 });
    }

    // Verify Firebase token
    const decodedToken = await auth.verifyIdToken(idToken);
    const userId = decodedToken.uid;
    const email = decodedToken.email;

    if (!email) {
      return NextResponse.json({ error: 'Email not found' }, { status: 400 });
    }

    // Create or get Stripe customer
    const customers = await stripe.customers.list({ email });
    let customer;

    if (customers.data.length > 0) {
      customer = customers.data[0];
    } else {
      customer = await stripe.customers.create({
        email,
        metadata: {
          firebaseUID: userId,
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
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/profile?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/pricing?canceled=true`,
      metadata: {
        firebaseUID: userId,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    // Log error details server-side
    console.error('Error creating checkout session:', error instanceof Error ? error.message : error);

    // Return user-friendly message without exposing internals
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
