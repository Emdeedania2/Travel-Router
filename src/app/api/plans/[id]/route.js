import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }
  try {
    const plan = await prisma.travelPlan.findFirst({
      where: { id: params.id, userId: session.user.id },
    });
    if (!plan) {
      return new Response(JSON.stringify({ error: 'Plan not found' }), { status: 404 });
    }
    return new Response(JSON.stringify(plan), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to fetch plan' }), { status: 500 });
  }
}