import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  try {
    const deals = await prisma.seasonalDeal.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return new Response(JSON.stringify(deals), { status: 200 });
  } catch (error) {
    console.error('Get deals error:', error);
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
    const { title, description, link, imageUrl, expiryDate } = body;
    if (!title || !description || !link || !expiryDate) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
    }

    const deal = await prisma.seasonalDeal.create({
      data: {
        title,
        description,
        link,
        imageUrl: imageUrl || '',
        expiryDate: new Date(expiryDate),
        active: true,
      },
    });
    return new Response(JSON.stringify(deal), { status: 201 });
  } catch (error) {
    console.error('Create deal error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create deal' }), { status: 500 });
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

    const deal = await prisma.seasonalDeal.update({
      where: { id },
      data,
    });
    return new Response(JSON.stringify(deal), { status: 200 });
  } catch (error) {
    console.error('Update deal error:', error);
    return new Response(JSON.stringify({ error: 'Failed to update deal' }), { status: 500 });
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

    await prisma.seasonalDeal.delete({ where: { id } });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('Delete deal error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete deal' }), { status: 500 });
  }
}