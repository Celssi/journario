import { NextRequest, NextResponse } from 'next/server';

/**
 * Middleware to protect authenticated routes
 * Runs at the edge before requests reach the application
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if user has a Firebase auth session cookie or token
  // Note: Firebase Auth uses client-side auth, so we check for the presence
  // of auth-related cookies that Firebase sets
  const hasAuthCookie =
    request.cookies.has('__session') || // Custom session cookie if you set one
    request.headers.get('authorization')?.startsWith('Bearer '); // JWT token

  // Protected routes that require authentication
  const protectedRoutes = ['/app', '/profile'];

  // Check if the current path is a protected route
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  // If trying to access a protected route without auth, redirect to login
  if (isProtectedRoute && !hasAuthCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // API routes should validate auth tokens themselves (already implemented)
  // Don't redirect API routes, let them return 401/403 as appropriate
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

// Configure which routes the middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - auth pages (login, register)
     */
    '/((?!_next/static|_next/image|favicon.ico|public|login|register|reset-password|$).*)',
  ],
};
