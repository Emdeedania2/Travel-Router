import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  try {
    const disclaimer = await prisma.disclaimer.findFirst({
      orderBy: { updatedAt: 'desc' },
    });
    if (!disclaimer) {
      return new Response(JSON.stringify({ content: '', active: false }), { status: 200 });
    }
    return new Response(JSON.stringify(disclaimer), { status: 200 });
  } catch (error) {
    console.error('Get disclaimer error:', error);
    return new Response(JSON.stringify({ content: '', active: false }), { status: 500 });
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await req.json();
    const { content, active } = body;
    if (!content) {
      return new Response(JSON.stringify({ error: 'Content required' }), { status: 400 });
    }

    // Update or create
    const existing = await prisma.disclaimer.findFirst();
    let disclaimer;
    if (existing) {
      disclaimer = await prisma.disclaimer.update({
        where: { id: existing.id },
        data: { content, active: active !== undefined ? active : true },
      });
    } else {
      disclaimer = await prisma.disclaimer.create({
        data: { content, active: active !== undefined ? active : true },
      });
    }
    return new Response(JSON.stringify(disclaimer), { status: 200 });
  } catch (error) {
    console.error('Update disclaimer error:', error);
    return new Response(JSON.stringify({ error: 'Failed to update disclaimer' }), { status: 500 });
  }
}