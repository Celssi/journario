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
    const email = decodedToken.email;

    if (!email) {
      return NextResponse.json({ error: 'Email not found' }, { status: 400 });
    }

    // Get Stripe customer
    const customers = await stripe.customers.list({ email });

    if (customers.data.length === 0) {
      return NextResponse.json({ error: 'No Stripe customer found' }, { status: 404 });
    }

    const customer = customers.data[0];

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
