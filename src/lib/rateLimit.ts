import { NextRequest, NextResponse } from 'next/server';

/**
 * Simple in-memory rate limiter.
 *
 * PRODUCTION LIMITATION: This implementation does NOT work correctly with
 * multiple Cloud Run instances. Each instance has its own in-memory store,
 * so rate limits are per-instance, not global. An attacker could exceed
 * limits by spreading requests across instances.
 *
 * For production at scale, consider:
 * - Redis (e.g. via Memorystore) for a shared rate limit store
 * - A dedicated rate limiting service (e.g. Upstash Redis, Cloudflare)
 * - Cloud Run with min-instances=1 (single instance) as a temporary workaround
 */
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Rate limit configuration
 */
interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // Time window in milliseconds
}

const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 10,
  windowMs: 60000, // 1 minute
};

/**
 * Get client identifier from request
 */
function getClientId(req: NextRequest): string {
  // Try to get IP address from various headers (for production behind proxy)
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  
  // Include user agent to make it more unique (optional)
  const userAgent = req.headers.get('user-agent') || '';
  
  return `${ip}-${userAgent.slice(0, 50)}`;
}

/**
 * Clean up expired entries periodically
 */
function cleanupExpiredEntries() {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}

// Clean up every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupExpiredEntries, 5 * 60 * 1000);
}

/**
 * Check if request should be rate limited
 * @param req NextRequest object
 * @param config Rate limit configuration
 * @returns Object with allowed status and remaining requests
 */
export function checkRateLimit(
  req: NextRequest,
  config: RateLimitConfig = DEFAULT_CONFIG
): { allowed: boolean; remaining: number; resetTime: number } {
  const clientId = getClientId(req);
  const now = Date.now();
  
  // Clean up expired entries
  cleanupExpiredEntries();
  
  const entry = rateLimitStore.get(clientId);
  
  if (!entry || entry.resetTime < now) {
    // Create new entry or reset expired one
    rateLimitStore.set(clientId, {
      count: 1,
      resetTime: now + config.windowMs,
    });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: now + config.windowMs,
    };
  }
  
  if (entry.count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
    };
  }
  
  // Increment count
  entry.count++;
  rateLimitStore.set(clientId, entry);
  
  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetTime: entry.resetTime,
  };
}

/**
 * Rate limit middleware for Next.js API routes
 * @param req NextRequest object
 * @param config Rate limit configuration
 * @returns NextResponse with 429 status if rate limited, null if allowed
 */
export function rateLimitMiddleware(
  req: NextRequest,
  config: RateLimitConfig = DEFAULT_CONFIG
): NextResponse | null {
  const result = checkRateLimit(req, config);
  
  if (!result.allowed) {
    const resetTimeSeconds = Math.ceil((result.resetTime - Date.now()) / 1000);
    return NextResponse.json(
      {
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': resetTimeSeconds.toString(),
          'X-RateLimit-Limit': config.maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
        },
      }
    );
  }
  
  return null;
}

/**
 * Rate limit configurations for different endpoints
 */
export const RATE_LIMITS = {
  // Stripe webhook - more lenient since it's from Stripe servers
  webhook: {
    maxRequests: 100,
    windowMs: 60000, // 1 minute
  },
  // User operations - moderate limit
  user: {
    maxRequests: 20,
    windowMs: 60000, // 1 minute
  },
  // Stripe operations - stricter limit
  stripe: {
    maxRequests: 15,
    windowMs: 60000, // 1 minute
  },
  // Default for other endpoints
  default: {
    maxRequests: 10,
    windowMs: 60000, // 1 minute
  },
} as const;

