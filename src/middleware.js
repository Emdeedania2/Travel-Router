import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Initialize Upstash Redis instance only if URL is provided
const redis = process.env.UPSTASH_REDIS_REST_URL 
  ? Redis.fromEnv() 
  : null;

// Create a new ratelimiter, that allows 50 requests per 10 seconds
const ratelimit = redis 
  ? new Ratelimit({
      redis: redis,
      limiter: Ratelimit.slidingWindow(50, '10 s'),
    })
  : null;

export default withAuth(
  async function middleware(req) {
    const ip = req.ip ?? '127.0.0.1';
    
    // Apply rate limiting only if Redis is configured
    if (ratelimit) {
      try {
        const { success, limit, reset, remaining } = await ratelimit.limit(ip);
        
        if (!success) {
          return new NextResponse('Too Many Requests', {
            status: 429,
            headers: {
              'X-RateLimit-Limit': limit.toString(),
              'X-RateLimit-Remaining': remaining.toString(),
              'X-RateLimit-Reset': reset.toString(),
            },
          });
        }
      } catch (error) {
        console.error("Rate limiting error:", error);
      }
    }

    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Admin routes protection
    if (path.startsWith('/admin')) {
      if (token?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/', req.url));
      }
    }

    // Auth pages redirect if logged in
    if ((path === '/login' || path === '/register') && token) {
      return NextResponse.redirect(new URL('/', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        // Public paths
        if (path === '/' || path.startsWith('/search') || path.startsWith('/legal') || path.startsWith('/api/webhooks')) {
          return true;
        }
        // Protected paths
        if (path.startsWith('/dashboard') || path.startsWith('/settings') || path.startsWith('/plans') || path.startsWith('/bookings')) {
          return !!token;
        }
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/settings/:path*',
    '/plans/:path*',
    '/bookings/:path*',
    '/admin/:path*',
    '/login',
    '/register',
    '/api/bookings',
    '/api/recommendations',
    '/api/plans',
    '/api/subscribe',
    '/api/user',
  ],
};