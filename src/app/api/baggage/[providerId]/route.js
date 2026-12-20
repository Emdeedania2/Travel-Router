import { prisma } from '@/lib/db/prisma.js';

export async function GET(req, { params }) {
  const { providerId } = params;
  if (!providerId) {
    return new Response(JSON.stringify({ error: 'Provider ID required' }), { status: 400 });
  }

  try {
    const baggage = await prisma.baggageFee.findUnique({
      where: { provider: providerId },
    });
    if (!baggage) {
      return new Response(JSON.stringify({ error: 'Baggage info not found' }), { status: 404 });
    }
    return new Response(JSON.stringify(baggage), { status: 200 });
  } catch (error) {
    console.error('Baggage fetch error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch baggage info' }), { status: 500 });
  }
}