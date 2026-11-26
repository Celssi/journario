import { NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';

interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

interface PushSubscriptionBody {
  endpoint: string;
  language?: string;
  expirationTime: number | null;
  keys: PushSubscriptionKeys;
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ code: 'unauthorized' }, { status: 401 });
    }

    const idToken = authHeader.slice(7);
    const decoded = await auth.verifyIdToken(idToken);
    const uid = decoded.uid;

    const body = (await request.json()) as PushSubscriptionBody;
    const { endpoint, expirationTime, keys, language } = body;

    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return NextResponse.json({ code: 'invalid_subscription' }, { status: 400 });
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
          code: 'other_device_conflict',
        },
        { status: 409 }
      );
    }

    // Always keep at most one subscription per user (this one)
    await userRef.set(
      {
        pushSubscriptions: [newSubscription],
        pushEnabled: true,
        notificationLanguage: language === 'en' ? 'en' : 'fi',
        updatedAt: new Date(),
      },
      { merge: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Push register error:', error);
    return NextResponse.json({ code: 'internal' }, { status: 500 });
  }
}
