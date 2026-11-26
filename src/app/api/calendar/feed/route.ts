import { randomBytes } from 'node:crypto';

import { NextRequest, NextResponse } from 'next/server';

import { auth, db } from '@/lib/firebase-admin';
import { RATE_LIMITS, rateLimitMiddleware } from '@/lib/rateLimit';
import { getRequestBaseUrl } from '@/lib/requestBaseUrl';

/**
 * Manages the user's private calendar subscription link.
 * calendarFeeds/{token} maps the secret token to the owner; only the server
 * can read or write it (Firestore rules deny client access).
 */

async function getUid(request: NextRequest): Promise<string | null> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  try {
    const decoded = await auth.verifyIdToken(authHeader.slice(7));
    return decoded.uid;
  } catch {
    return null;
  }
}

function feedUrl(request: NextRequest, token: string): string {
  return `${getRequestBaseUrl(request)}/api/calendar/ics/${token}.ics`;
}

async function currentToken(uid: string): Promise<string | null> {
  const userDoc = await db.collection('users').doc(uid).get();
  const token = userDoc.data()?.calendarFeedToken;
  return typeof token === 'string' && token ? token : null;
}

async function removeFeed(uid: string, token: string | null) {
  const batch = db.batch();
  if (token) batch.delete(db.collection('calendarFeeds').doc(token));
  batch.set(db.collection('users').doc(uid), { calendarFeedToken: null }, { merge: true });
  await batch.commit();
}

export async function GET(request: NextRequest) {
  const uid = await getUid(request);
  if (!uid) return NextResponse.json({ code: 'unauthorized' }, { status: 401 });
  try {
    const token = await currentToken(uid);
    return NextResponse.json({ url: token ? feedUrl(request, token) : null });
  } catch (error) {
    console.error('Calendar feed read error:', error);
    return NextResponse.json({ code: 'internal' }, { status: 500 });
  }
}

/** Creates the link, or replaces it with a new one (the old link stops working). */
export async function POST(request: NextRequest) {
  const rateLimitResponse = rateLimitMiddleware(request, RATE_LIMITS.user);
  if (rateLimitResponse) return rateLimitResponse;

  const uid = await getUid(request);
  if (!uid) return NextResponse.json({ code: 'unauthorized' }, { status: 401 });
  try {
    const oldToken = await currentToken(uid);
    const token = randomBytes(24).toString('base64url');
    const batch = db.batch();
    if (oldToken) batch.delete(db.collection('calendarFeeds').doc(oldToken));
    batch.set(db.collection('calendarFeeds').doc(token), { uid, createdAt: new Date() });
    batch.set(db.collection('users').doc(uid), { calendarFeedToken: token }, { merge: true });
    await batch.commit();
    return NextResponse.json({ url: feedUrl(request, token) });
  } catch (error) {
    console.error('Calendar feed create error:', error);
    return NextResponse.json({ code: 'internal' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const uid = await getUid(request);
  if (!uid) return NextResponse.json({ code: 'unauthorized' }, { status: 401 });
  try {
    await removeFeed(uid, await currentToken(uid));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Calendar feed delete error:', error);
    return NextResponse.json({ code: 'internal' }, { status: 500 });
  }
}
