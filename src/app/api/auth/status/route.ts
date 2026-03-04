import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getPatreonUser, refreshAccessToken } from "@/lib/patreon";

export async function GET() {
  const session = await getSession();

  if (!session.isLoggedIn) {
    return NextResponse.json({
      isLoggedIn: false,
      isPatron: false,
    });
  }

  // Check if token needs refresh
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
      // Token refresh failed, user needs to re-authenticate
      session.destroy();
      return NextResponse.json({
        isLoggedIn: false,
        isPatron: false,
      });
    }
  }

  // Re-verify patron status on each request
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

  return NextResponse.json({
    isLoggedIn: session.isLoggedIn,
    isPatron: session.isPatron,
    userName: session.patreonUserName,
  });
}

