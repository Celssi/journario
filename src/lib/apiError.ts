import { NextResponse } from 'next/server';

/**
 * Creates a standardized error response for API routes
 * Prevents leaking sensitive error details in production
 *
 * @param error The error object
 * @param userMessage User-friendly error message
 * @param statusCode HTTP status code (default: 500)
 * @returns NextResponse with error
 */
export function createApiErrorResponse(
  error: unknown,
  userMessage: string = 'An error occurred',
  statusCode: number = 500
): NextResponse {
  // Log the full error server-side (but don't send to client)
  if (process.env.NODE_ENV === 'production') {
    // In production, log without stack trace to avoid sensitive data exposure
    console.error(`API Error: ${userMessage}`, error instanceof Error ? error.message : error);
  } else {
    // In development, log full error including stack trace for debugging
    console.error('API Error:', error);
  }

  // Return sanitized error message to client
  return NextResponse.json(
    {
      error: userMessage,
      // Only include error details in development
      ...(process.env.NODE_ENV !== 'production' &&
        error instanceof Error && {
          details: error.message,
        }),
    },
    { status: statusCode }
  );
}

/**
 * Validates that required environment variables are set
 *
 * @param vars Array of environment variable names
 * @throws Error if any required variable is missing
 */
export function validateEnvVars(vars: string[]): void {
  const missing = vars.filter(v => !process.env[v]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
