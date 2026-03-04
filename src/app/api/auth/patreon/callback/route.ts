import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { exchangeCodeForTokens, getPatreonUser } from "@/lib/patreon";

function getBaseUrl(request: NextRequest): string {
  // Use NEXT_PUBLIC_BASE_URL if set, otherwise try to construct from headers
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }

  // Try to get from x-forwarded headers (common in reverse proxies/Cloud Run)
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";

  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  // Fallback to request.url (works in development)
  return request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const baseUrl = getBaseUrl(request);

  // Handle OAuth errors
  if (error) {
    console.error("Patreon OAuth error:", error);
    return NextResponse.redirect(
      new URL("/app?error=auth_failed", baseUrl)
    );
  }

  if (!code) {
    return NextResponse.redirect(new URL("/app?error=no_code", baseUrl));
  }

  try {
    // Exchange code for tokens
    const tokens = await exchangeCodeForTokens(code);

    // Get user info and patron status
    const user = await getPatreonUser(tokens.accessToken);

    // Save to session
    const session = await getSession();
    session.isLoggedIn = true;
    session.isPatron = user.isPatron;
    session.patreonUserId = user.id;
    session.patreonUserName = user.name;
    session.accessToken = tokens.accessToken;
    session.refreshToken = tokens.refreshToken;
    session.tokenExpiresAt = Date.now() + tokens.expiresIn * 1000;
    await session.save();

    // Redirect back to app dashboard
    return NextResponse.redirect(new URL("/app", baseUrl));
  } catch (err) {
    console.error("Patreon callback error:", err);
    return NextResponse.redirect(
      new URL("/app?error=callback_failed", baseUrl)
    );
  }
}

