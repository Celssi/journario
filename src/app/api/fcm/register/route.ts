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
    const { token } = body;
    if (!token || typeof token !== 'string') {
      return NextResponse.json({ error: 'Token required' }, { status: 400 });
    }

    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    const fcmTokenEntry = {
      token,
      deviceType: 'web',
      lastActive: new Date().toISOString(),
    };

    let fcmTokens: Array<{ token: string; deviceType: string; lastActive: string }> = [];
    if (userDoc.exists) {
      fcmTokens = userDoc.data()?.fcmTokens || [];
    }

    const existingIndex = fcmTokens.findIndex(t => t.token === token);
    if (existingIndex >= 0) {
      fcmTokens[existingIndex] = fcmTokenEntry;
    } else {
      fcmTokens.push(fcmTokenEntry);
    }

    await userRef.set({ fcmTokens, updatedAt: new Date() }, { merge: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('FCM register error:', error);
    return NextResponse.json({ error: 'Failed to register token' }, { status: 500 });
  }
}
