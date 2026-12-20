import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const plans = await prisma.travelPlan.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });
    return new Response(JSON.stringify(plans), { status: 200 });
  } catch (error) {
    console.error('Get plans error:', error);
    return new Response(JSON.stringify([]), { status: 500 });
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await req.json();
    const { name, segments } = body;
    if (!name || !segments || !segments.length) {
      return new Response(JSON.stringify({ error: 'Name and segments required' }), { status: 400 });
    }

    const plan = await prisma.travelPlan.create({
      data: {
        userId: session.user.id,
        name,
        segments: segments,
      },
    });
    return new Response(JSON.stringify(plan), { status: 201 });
  } catch (error) {
    console.error('Create plan error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create plan' }), { status: 500 });
  }
}