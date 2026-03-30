import { NextRequest, NextResponse } from 'next/server';

import { getSession } from '@/lib/session';

function getBaseUrl(request: NextRequest): string {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }
  const forwardedHost = request.headers.get('x-forwarded-host');
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  session.destroy();

  return NextResponse.redirect(new URL('/', getBaseUrl(request)));
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  session.destroy();

  return NextResponse.json({ success: true });
}
