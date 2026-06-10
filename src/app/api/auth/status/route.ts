import { NextResponse } from 'next/server';

import { getPatreonUser, refreshAccessToken } from '@/lib/patreon';
import { getSession } from '@/lib/session';

function sessionStatus(session: Awaited<ReturnType<typeof getSession>>) {
  return {
    isLoggedIn: session.isLoggedIn,
    isPatron: session.isPatron,
    userName: session.patreonUserName,
  };
}

export async function GET() {
  const session = await getSession();

  if (!session.isLoggedIn) {
    return NextResponse.json({
      isLoggedIn: false,
      isPatron: false,
    });
  }

  return NextResponse.json(sessionStatus(session));
}

export async function POST() {
  const session = await getSession();

  if (!session.isLoggedIn) {
    return NextResponse.json({
      isLoggedIn: false,
      isPatron: false,
    });
  }

  if (session.tokenExpiresAt && Date.now() > session.tokenExpiresAt - 60000) {
    try {
      if (session.refreshToken) {
        const tokens = await refreshAccessToken(session.refreshToken);
        session.accessToken = tokens.accessToken;
        session.refreshToken = tokens.refreshToken;
        session.tokenExpiresAt = Date.now() + tokens.expiresIn * 1000;
        await session.save();
      }
    } catch {
      session.destroy();
      return NextResponse.json({
        isLoggedIn: false,
        isPatron: false,
      });
    }
  }

  if (session.accessToken) {
    try {
      const user = await getPatreonUser(session.accessToken);
      if (session.isPatron !== user.isPatron) {
        session.isPatron = user.isPatron;
        await session.save();
      }
    } catch {
      // API call failed, use cached status
    }
  }

  return NextResponse.json(sessionStatus(session));
}
