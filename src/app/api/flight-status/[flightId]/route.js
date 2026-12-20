import { getFlightStatus } from '@/lib/api-providers/aviationstack-client.js';

export async function GET(req, { params }) {
  const { flightId } = params;
  if (!flightId) {
    return new Response(JSON.stringify({ error: 'Flight ID required' }), { status: 400 });
  }

  try {
    const status = await getFlightStatus(flightId);
    return new Response(JSON.stringify(status), { status: 200 });
  } catch (error) {
    console.error('Flight status error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch flight status' }), { status: 500 });
  }
}