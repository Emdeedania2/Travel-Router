import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';
import { NextResponse } from 'next/server';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const skip = (page - 1) * limit;

    const where = search ? {
      OR: [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ],
    } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          subscription: {
            select: {
              plan: true,
              status: true
            }
          }
        },
      }),
      prisma.user.count({ where }),
    ]);

    return new NextResponse(JSON.stringify({
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    }), { status: 200 });

  } catch (error) {
    console.error('Fetch users error:', error);
    return new NextResponse(JSON.stringify({ error: 'Failed to fetch users' }), { status: 500 });
  }
}

export async function DELETE(req) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return new NextResponse(JSON.stringify({ error: 'User ID required' }), { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) {
      return new NextResponse(JSON.stringify({ error: 'User not found' }), { status: 404 });
    }

    if (targetUser.role === 'ADMIN') {
      return new NextResponse(JSON.stringify({ error: 'Admin accounts cannot be deleted' }), { status: 403 });
    }

    await prisma.user.delete({ where: { id } });
    return new NextResponse(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('Delete user error:', error);
    return new NextResponse(JSON.stringify({ error: 'Failed to delete user' }), { status: 500 });
  }
}
