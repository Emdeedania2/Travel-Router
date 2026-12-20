import { getAirports } from '@/lib/api-providers/index.js';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('query');

  if (!query || query.length < 2) {
    return new Response(JSON.stringify([]), { status: 200 });
  }

  try {
    const results = await getAirports(query);
    return new Response(JSON.stringify(results), { status: 200 });
  } catch (error) {
    console.error('Airport search error:', error);
    return new Response(JSON.stringify([]), { status: 500 });
  }
}