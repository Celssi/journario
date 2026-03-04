import { NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';

interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

interface PushSubscriptionBody {
  endpoint: string;
  expirationTime: number | null;
  keys: PushSubscriptionKeys;
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const idToken = authHeader.slice(7);
    const decoded = await auth.verifyIdToken(idToken);
    const uid = decoded.uid;

    const body = (await request.json()) as PushSubscriptionBody;
    const { endpoint, expirationTime, keys } = body;

    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return NextResponse.json(
        { error: 'Invalid subscription: endpoint and keys required' },
        { status: 400 }
      );
    }

    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    const newSubscription = {
      endpoint,
      expirationTime: expirationTime ?? null,
      keys: { p256dh: keys.p256dh, auth: keys.auth },
      createdAt: new Date().toISOString(),
    };

    let pushSubscriptions: Array<{
      endpoint: string;
      expirationTime: number | null;
      keys: { p256dh: string; auth: string };
      createdAt: string;
    }> = [];

    if (userDoc.exists) {
      pushSubscriptions = userDoc.data()?.pushSubscriptions || [];
    }

    const otherSubscriptions = pushSubscriptions.filter(s => s.endpoint !== endpoint);

    if (otherSubscriptions.length > 0) {
      return NextResponse.json(
        {
          error:
            'Notifications are already enabled on another device. Please disable them there first.',
        },
        { status: 409 }
      );
    }

    // Always keep at most one subscription per user (this one)
    await userRef.set(
      { pushSubscriptions: [newSubscription], updatedAt: new Date() },
      { merge: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Push register error:', error);
    return NextResponse.json({ error: 'Failed to register for notifications' }, { status: 500 });
  }
}
