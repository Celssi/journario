import { NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const idToken = authHeader.slice(7);
    const decoded = await auth.verifyIdToken(idToken);
    const uid = decoded.uid;

    const body = await request.json();
    const { endpoint } = body;

    if (!endpoint || typeof endpoint !== 'string') {
      return NextResponse.json({ error: 'Endpoint required' }, { status: 400 });
    }

    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    let pushSubscriptions: Array<{
      endpoint: string;
      expirationTime: number | null;
      keys: { p256dh: string; auth: string };
      createdAt: string;
    }> = userDoc.data()?.pushSubscriptions || [];

    pushSubscriptions = pushSubscriptions.filter(s => s.endpoint !== endpoint);

    await userRef.set({ pushSubscriptions, updatedAt: new Date() }, { merge: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Push unregister error:', error);
    return NextResponse.json({ error: 'Failed to disable notifications' }, { status: 500 });
  }
}
