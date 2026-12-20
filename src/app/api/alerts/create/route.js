import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    if (session.user?.role !== 'ADMIN' && session.user?.plan !== 'PRO') {
      return new Response(JSON.stringify({ error: 'Upgrade to PRO to set price alerts' }), { status: 403 });
    }

    const body = await req.json();
    const { origin, destination, date, targetPrice } = body;

    if (!origin || !destination || !date || !targetPrice) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
    }

    const alert = await prisma.priceAlert.create({
      data: {
        userId: session.user.id,
        origin,
        destination,
        targetPrice,
        departureDate: new Date(date),
        alertType: 'EMAIL',
        isActive: true,
      }
    });

    return new Response(JSON.stringify({ success: true, alert }), { status: 201 });
  } catch (error) {
    console.error('Error creating price alert:', error);
    return new Response(JSON.stringify({ error: 'Failed to create alert' }), { status: 500 });
  }
}
