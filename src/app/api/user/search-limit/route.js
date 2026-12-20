import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';
import redis from '@/lib/db/redis.js';
import { SEARCH_LIMIT_DAILY } from '@/lib/constants.js';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ remaining: 0, isPro: false }), { status: 200 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { subscription: true },
    });
    const isPro = user?.role === 'ADMIN' || (user?.subscription?.plan === 'PRO' && user?.subscription?.status === 'ACTIVE');
    let remaining = SEARCH_LIMIT_DAILY;

    if (!isPro) {
      const key = `search_limit:${session.user.id}:${new Date().toISOString().split('T')[0]}`;
      const count = await redis.get(key);
      const used = count ? parseInt(count, 10) : 0;
      remaining = Math.max(0, SEARCH_LIMIT_DAILY - used);
    }

    return new Response(JSON.stringify({ remaining, isPro }), { status: 200 });
  } catch (error) {
    console.error('Search limit error:', error);
    return new Response(JSON.stringify({ remaining: 0, isPro: false }), { status: 500 });
  }
}