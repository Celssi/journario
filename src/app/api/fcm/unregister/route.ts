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

    if (!userDoc.exists) {
      return NextResponse.json({ success: true });
    }

    let fcmTokens: Array<{ token: string; deviceType: string; lastActive: string }> =
      userDoc.data()?.fcmTokens || [];
    fcmTokens = fcmTokens.filter(t => t.token !== token);

    await userRef.update({
      fcmTokens,
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('FCM unregister error:', error);
    return NextResponse.json({ error: 'Failed to unregister token' }, { status: 500 });
  }
}
