import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const bookings = await prisma.userBooking.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });
    return new Response(JSON.stringify(bookings), { status: 200 });
  } catch (error) {
    console.error('Get bookings error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch bookings' }), { status: 500 });
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await req.json();
    const { origin, destination, travelDate, travelTime, class: classType, provider, price, bookingUrl } = body;

    if (!origin || !destination || !travelDate || !price) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
    }

    const booking = await prisma.userBooking.create({
      data: {
        userId: session.user.id,
        origin,
        destination,
        travelDate: new Date(travelDate),
        travelTime: travelTime || null,
        class: classType || 'economy',
        provider: provider || 'airline',
        price: parseFloat(price),
        currency: 'NGN',
        bookingUrl: bookingUrl || '',
      },
    });
    return new Response(JSON.stringify(booking), { status: 201 });
  } catch (error) {
    console.error('Create booking error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create booking' }), { status: 500 });
  }
}