import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  try {
    const baggage = await prisma.baggageFee.findMany({
      orderBy: { provider: 'asc' },
    });
    return new Response(JSON.stringify(baggage), { status: 200 });
  } catch (error) {
    console.error('Get baggage error:', error);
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
    const { provider, providerName, type, freeAllowanceKg, excessFeePerKg, currency } = body;
    if (!provider || !providerName || !type || freeAllowanceKg === undefined || excessFeePerKg === undefined) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
    }

    const baggage = await prisma.baggageFee.create({
      data: {
        provider,
        providerName,
        type,
        freeAllowanceKg: parseInt(freeAllowanceKg),
        excessFeePerKg: parseFloat(excessFeePerKg),
        currency: currency || 'NGN',
      },
    });
    return new Response(JSON.stringify(baggage), { status: 201 });
  } catch (error) {
    console.error('Create baggage error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create baggage fee' }), { status: 500 });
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

    const baggage = await prisma.baggageFee.update({
      where: { id },
      data,
    });
    return new Response(JSON.stringify(baggage), { status: 200 });
  } catch (error) {
    console.error('Update baggage error:', error);
    return new Response(JSON.stringify({ error: 'Failed to update baggage fee' }), { status: 500 });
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

    await prisma.baggageFee.delete({ where: { id } });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('Delete baggage error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete baggage fee' }), { status: 500 });
  }
}