import { searchFlights } from '@/lib/api-providers/index.js';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const origin = searchParams.get('origin');
  const destination = searchParams.get('destination');
  const date = searchParams.get('date');
  const classType = searchParams.get('class') || 'economy';

  if (!origin || !destination || !date) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
  }

  try {
    const data = await searchFlights({
      origin,
      destination,
      date,
      classType,
    });
    const normalized = data.map((flight) => ({
      id: `${flight.airline}-${flight.flightNumber}-${flight.date}`,
      origin: flight.origin,
      destination: flight.destination,
      departureTime: flight.departureTime || '',
      arrivalTime: flight.arrivalTime || '',
      date: flight.date,
      price: flight.price,
      currency: flight.currency || 'USD',
      duration: flight.duration || '',
      stops: flight.stops || 0,
      airlineCode: flight.airline,
      class: classType,
      bookingUrl: `https://www.travelpayouts.com/redirect?flight=${flight.flightNumber}&origin=${origin}&destination=${destination}&date=${date}`,
      logo: `https://logos.skyscnr.com/airlines/${flight.airline}.png`,
    }));
    return new Response(JSON.stringify(normalized), { status: 200 });
  } catch (error) {
    console.error('Flight search error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch flights' }), { status: 500 });
  }
}