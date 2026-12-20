import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  try {
    const routes = await prisma.popularRoute.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return new Response(JSON.stringify(routes), { status: 200 });
  } catch (error) {
    console.error('Get routes error:', error);
    return new Response(JSON.stringify([]), { status: 500 });
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await req.json();
    const { origin, destination } = body;
    if (!origin || !destination) {
      return new Response(JSON.stringify({ error: 'Origin and destination required' }), { status: 400 });
    }

    const route = await prisma.popularRoute.create({
      data: { origin, destination, active: true },
    });
    return new Response(JSON.stringify(route), { status: 201 });
  } catch (error) {
    console.error('Create route error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create route' }), { status: 500 });
  }
}

export async function DELETE(req) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return new Response(JSON.stringify({ error: 'ID required' }), { status: 400 });
    }

    await prisma.popularRoute.delete({ where: { id } });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('Delete route error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete route' }), { status: 500 });
  }
}