import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const history = await prisma.searchHistory.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    const parsedHistory = history.map(item => ({
      ...item,
      query: typeof item.query === 'string' ? JSON.parse(item.query) : item.query
    }));
    return new Response(JSON.stringify(parsedHistory), { status: 200 });
  } catch (error) {
    console.error('Search history error:', error);
    return new Response(JSON.stringify([]), { status: 500 });
  }
}