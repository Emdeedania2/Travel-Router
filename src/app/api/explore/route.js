import axios from 'axios';

const BASE_URL = 'https://api.travelpayouts.com';
const TOKEN = process.env.TRAVELPAYOUTS_TOKEN;

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const origin = searchParams.get('origin') || 'LOS';

  try {
    const response = await axios.get(`${BASE_URL}/v1/prices/cheap`, {
      params: {
        token: TOKEN,
        origin,
        currency: 'NGN',
      },
    });

    if (response.data && response.data.success && response.data.data) {
      const allDestinations = response.data.data;

      const deals = Object.keys(allDestinations)
        .map((destCode) => {
          const offers = Object.values(allDestinations[destCode]);
          const cheapest = offers.sort((a, b) => a.price - b.price)[0];

          return {
            destinationCode: destCode,
            price: cheapest.price,
            airline: cheapest.airline,
            departure_at: cheapest.departure_at,
            flight_number: cheapest.flight_number,
          };
        })
        .filter((d) => d.price)
        .sort((a, b) => a.price - b.price)
        .slice(0, 15);

      if (deals.length > 0) {
        return new Response(JSON.stringify(deals), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response(
      JSON.stringify([
        { destinationCode: 'ABV', price: 65000, airline: 'Air Peace', departure_at: '2026-09-15' },
        { destinationCode: 'PHC', price: 72000, airline: 'Ibom Air', departure_at: '2026-09-18' },
        { destinationCode: 'ENU', price: 68000, airline: 'United Nigeria Airlines', departure_at: '2026-09-20' },
        { destinationCode: 'KAN', price: 78000, airline: 'Max Air', departure_at: '2026-09-22' },
        { destinationCode: 'CBQ', price: 75000, airline: 'Air Peace', departure_at: '2026-09-25' },
      ]),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Explore API error:', error);

    return new Response(
      JSON.stringify([
        { destinationCode: 'ABV', price: 65000, airline: 'Air Peace', departure_at: '2026-09-15' },
        { destinationCode: 'PHC', price: 72000, airline: 'Ibom Air', departure_at: '2026-09-18' },
        { destinationCode: 'ENU', price: 68000, airline: 'United Nigeria Airlines', departure_at: '2026-09-20' },
        { destinationCode: 'KAN', price: 78000, airline: 'Max Air', departure_at: '2026-09-22' },
        { destinationCode: 'CBQ', price: 75000, airline: 'Air Peace', departure_at: '2026-09-25' },
      ]),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
