import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';
import bcrypt from 'bcryptjs';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { subscription: true },
    });
    if (!user) {
      return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });
    }
    // Remove password
    const { password, ...userWithoutPassword } = user;
    return new Response(JSON.stringify(userWithoutPassword), { status: 200 });
  } catch (error) {
    console.error('Get user error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch user' }), { status: 500 });
  }
}

export async function PUT(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await req.json();
    const { name, email, currentPassword, newPassword } = body;

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;

    if (newPassword) {
      if (!currentPassword) {
        return new Response(JSON.stringify({ error: 'Current password required' }), { status: 400 });
      }
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
      });
      if (!user || !user.password) {
        return new Response(JSON.stringify({ error: 'Password not set' }), { status: 400 });
      }
      const isValid = await bcrypt.compare(currentPassword, user.password);
      if (!isValid) {
        return new Response(JSON.stringify({ error: 'Current password incorrect' }), { status: 401 });
      }
      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
    });
    const { password, ...result } = updated;
    return new Response(JSON.stringify(result), { status: 200 });
  } catch (error) {
    console.error('Update user error:', error);
    return new Response(JSON.stringify({ error: 'Failed to update user' }), { status: 500 });
  }
}

export async function DELETE(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await req.json();
    const { password } = body;
    if (!password) {
      return new Response(JSON.stringify({ error: 'Password required' }), { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });
    if (!user || !user.password) {
      return new Response(JSON.stringify({ error: 'Password not set' }), { status: 400 });
    }
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return new Response(JSON.stringify({ error: 'Invalid password' }), { status: 401 });
    }

    // Delete user and all related data (cascades if set in schema)
    await prisma.user.delete({ where: { id: session.user.id } });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('Delete user error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete account' }), { status: 500 });
  }
}