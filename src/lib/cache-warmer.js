import redis from './db/redis.js';
import { searchFlights } from './api-providers/index.js';
import { prisma } from './db/prisma.js';
import { CACHE_TTL_FLIGHT } from './constants.js';
import { DEFAULT_POPULAR_ROUTES } from './utils/popular-routes.js';

async function getPopularRoutes() {
  try {
    const dbRoutes = await prisma.popularRoute.findMany({
      where: { active: true },
    });
    if (dbRoutes.length > 0) {
      return dbRoutes.map(r => ({ origin: r.origin, destination: r.destination }));
    }
  } catch (error) {
    console.error('Failed to fetch popular routes from DB:', error);
  }
  return DEFAULT_POPULAR_ROUTES;
}

async function getNextDates(days = 7) {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export async function warmCache() {
  console.log('Starting cache warmer...');
  const routes = await getPopularRoutes();
  const dates = await getNextDates(7);

  for (const route of routes) {
    for (const date of dates) {
      const cacheKey = `travelpayouts:${route.origin}:${route.destination}:${date}`;
      try {
        const cached = await redis.get(cacheKey);
        if (cached) {
          console.log(`Cache hit for ${route.origin}->${route.destination} ${date}, skipping.`);
          continue;
        }

        console.log(`Warming cache for ${route.origin}->${route.destination} ${date}...`);
        const results = await searchFlights({
          origin: route.origin,
          destination: route.destination,
          date: date,
          classType: 'economy',
        });
        if (results && results.length) {
          await redis.setex(cacheKey, CACHE_TTL_FLIGHT, JSON.stringify(results));
          console.log(`Cached ${results.length} results for ${route.origin}->${route.destination} ${date}`);
        } else {
          console.log(`No results for ${route.origin}->${route.destination} ${date}`);
        }
      } catch (error) {
        console.error(`Error warming cache for ${route.origin}->${route.destination} ${date}:`, error.message);
      }
    }
  }
  console.log('Cache warmer completed.');
}

if (require.main === module) {
  warmCache().then(() => process.exit(0)).catch(() => process.exit(1));
}