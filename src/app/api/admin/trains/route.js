import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const trains = await prisma.trainSchedule.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return new Response(JSON.stringify(trains), { status: 200 });
  } catch (error) {
    console.error('Get trains error:', error);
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
    const { origin, originCode, destination, destinationCode, departures, classes, duration, provider } = body;
    if (!origin || !destination || !departures || !classes) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
    }

    const train = await prisma.trainSchedule.create({
      data: {
        origin,
        originCode: originCode || '',
        destination,
        destinationCode: destinationCode || '',
        departures,
        classes,
        duration: duration || '',
        provider: provider || 'Nigerian Railway Corporation',
      },
    });
    return new Response(JSON.stringify(train), { status: 201 });
  } catch (error) {
    console.error('Create train error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create train schedule' }), { status: 500 });
  }
}

export async function PUT(req) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, ...data } = body;
    if (!id) {
      return new Response(JSON.stringify({ error: 'ID required' }), { status: 400 });
    }

    const train = await prisma.trainSchedule.update({
      where: { id },
      data,
    });
    return new Response(JSON.stringify(train), { status: 200 });
  } catch (error) {
    console.error('Update train error:', error);
    return new Response(JSON.stringify({ error: 'Failed to update train schedule' }), { status: 500 });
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

    await prisma.trainSchedule.delete({ where: { id } });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('Delete train error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete train schedule' }), { status: 500 });
  }
}