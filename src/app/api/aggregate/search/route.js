import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { searchFlights, getWeekAveragePrice, getFlexibleDates } from '@/lib/api-providers/index.js';
import { normalizeFlight } from '@/lib/utils/normalizer.js';
import { filterByTime } from '@/lib/utils/time-filter.js';
import { sortByBestValue, sortByPrice } from '@/lib/utils/value-sorter.js';
import { mapClassToProvider } from '@/lib/utils/class-mapper.js';
import { checkSearchLimit } from '@/lib/auth/rate-limit.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  const { searchParams } = new URL(req.url);
  const origin = searchParams.get('origin');
  const destination = searchParams.get('destination');
  const date = searchParams.get('date');
  const returnDate = searchParams.get('returnDate');
  const type = searchParams.get('type') || 'one-way';
  const time = searchParams.get('time') || 'any';
  const classType = searchParams.get('class') || 'economy';
  const sort = searchParams.get('sort') || 'best';

  if (!origin || !destination || !date) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
  }

  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true },
    });
    const isPro = user?.role === 'ADMIN' || (user?.subscription?.plan === 'PRO' && user?.subscription?.status === 'ACTIVE');
    if (!isPro) {
      const limit = await checkSearchLimit(userId);
      if (!limit.allowed) {
        return new Response(
          JSON.stringify({
            error: 'Daily search limit reached. Upgrade to Pro for unlimited searches.',
            limitReached: true,
          }),
          { status: 429 }
        );
      }
    }
  }

  try {
    const searchPromises = [
      searchFlights({
        origin,
        destination,
        date,
        classType: mapClassToProvider(classType, 'flight'),
      }).catch(() => [])
    ];

    if (returnDate && type === 'round-trip') {
      searchPromises.push(
        searchFlights({
          origin: destination,
          destination: origin,
          date: returnDate,
          classType: mapClassToProvider(classType, 'flight'),
        }).catch(() => [])
      );
    }

    // Nearby Airport Hack Logic
    const nearbyAirports = {
      'LOS': { code: 'IBA', name: 'Ibadan', distance: '120km' },
      'QOW': { code: 'ABB', name: 'Asaba', distance: '85km' },
      'ABV': { code: 'KAD', name: 'Kaduna', distance: '190km' }
    };

    let altOrigin = null;
    let altDestination = null;
    let nearbyInfo = null;

    if (nearbyAirports[origin?.toUpperCase()]) {
      altOrigin = nearbyAirports[origin.toUpperCase()].code;
      nearbyInfo = { ...nearbyAirports[origin.toUpperCase()], type: 'origin' };
      searchPromises.push(searchFlights({
        origin: altOrigin,
        destination,
        date,
        classType: mapClassToProvider(classType, 'flight')
      }).catch(() => []));
    } else if (nearbyAirports[destination?.toUpperCase()]) {
      altDestination = nearbyAirports[destination.toUpperCase()].code;
      nearbyInfo = { ...nearbyAirports[destination.toUpperCase()], type: 'destination' };
      searchPromises.push(searchFlights({
        origin,
        destination: altDestination,
        date,
        classType: mapClassToProvider(classType, 'flight')
      }).catch(() => []));
    }

    const [flightsRaw, ...rest] = await Promise.all([
      ...searchPromises,
      getFlexibleDates(origin, destination, date).catch(() => [])
    ]);

    const flexibleDates = rest.pop(); 
    const returnFlightsRaw = returnDate ? rest.shift() : [];
    const nearbyFlightsRaw = nearbyInfo ? rest.shift() : [];

    let allResults = [];
    if (flightsRaw && flightsRaw.length) {
      allResults = flightsRaw.map(f => {
        return {
          id: f.id,
          provider: f.airlineName || f.provider,
          airlineCode: f.airlineCode,
          origin: f.origin,
          destination: f.destination,
          departureTime: f.departureTime,
          arrivalTime: f.arrivalTime,
          duration: f.duration || 'N/A',
          date: f.date || date,
          class: classType,
          price: f.price,
          currency: f.currency,
          stops: f.stops || 0,
          bookingUrl: f.bookingUrl || '#',
          deepLink: f.deepLink || f.bookingUrl || '#',
          isTrain: false,
          logo: `/plane-icon.svg`,
          baggage: f.baggage || null
        };
      });

      // Hacker Fare Logic for Round Trips
      if (returnFlightsRaw && returnFlightsRaw.length > 0) {
        const sortedOutbound = [...flightsRaw].sort((a, b) => a.price - b.price);
        const sortedInbound = [...returnFlightsRaw].sort((a, b) => a.price - b.price);
        
        const bestOut = sortedOutbound[0];
        const bestIn = sortedInbound[0];

        if (bestOut && bestIn && bestOut.airlineCode !== bestIn.airlineCode) {
          allResults.unshift({
            id: `hacker-${bestOut.id}-${bestIn.id}`,
            provider: 'Mixed Airlines',
            airlineCode: 'MIX',
            origin: bestOut.origin,
            destination: bestOut.destination,
            departureTime: bestOut.departureTime,
            arrivalTime: bestIn.arrivalTime, 
            duration: 'Multiple', 
            date: bestOut.date,
            class: classType,
            price: bestOut.price + bestIn.price,
            currency: bestOut.currency,
            stops: 0,
            bookingUrl: '#', 
            deepLink: '#',
            isTrain: false,
            logo: `/plane-icon.svg`, 
            baggage: bestOut.baggage,
            isHackerFare: true,
            outboundFlight: bestOut,
            inboundFlight: bestIn,
          });
        }
      }

      // Nearby Airport Logic
      if (nearbyFlightsRaw && nearbyFlightsRaw.length > 0) {
        const sortedNearby = [...nearbyFlightsRaw].sort((a, b) => a.price - b.price);
        const bestNearby = sortedNearby[0];
        
        if (bestNearby) {
          allResults.push({
            id: `nearby-${bestNearby.id}`,
            provider: bestNearby.airlineName || bestNearby.provider,
            airlineCode: bestNearby.airlineCode,
            origin: bestNearby.origin,
            destination: bestNearby.destination,
            departureTime: bestNearby.departureTime,
            arrivalTime: bestNearby.arrivalTime,
            duration: bestNearby.duration || 'N/A',
            date: bestNearby.date || date,
            class: classType,
            price: bestNearby.price,
            currency: bestNearby.currency,
            stops: bestNearby.stops || 0,
            bookingUrl: bestNearby.bookingUrl || '#',
            deepLink: bestNearby.deepLink || bestNearby.bookingUrl || '#',
            isTrain: false,
            logo: `/plane-icon.svg`,
            baggage: bestNearby.baggage || null,
            isNearbyHack: true,
            nearbyInfo: nearbyInfo
          });
        }
      }
    }

    allResults = filterByTime(allResults, time);

    if (sort === 'best') {
      allResults = sortByBestValue(allResults);
    } else if (sort === 'price_asc') {
      allResults = sortByPrice(allResults, true);
    } else if (sort === 'price_desc') {
      allResults = sortByPrice(allResults, false);
    }

    // Savings Calculation against the next 7 days
    let weekAverage = null;
    if (allResults.length > 0) {
      try {
        weekAverage = await getWeekAveragePrice(origin, destination, date);
        
        if (weekAverage) {
          allResults = allResults.map(flight => {
            if (flight.price < weekAverage) {
              const saved = Math.round(weekAverage - flight.price);
              if (saved > (weekAverage * 0.05)) { 
                flight.savingsAmount = saved;
                flight.weekAverage = Math.round(weekAverage);
              }
            }
            return flight;
          });
        }
      } catch (err) {
        console.error('Error calculating week average savings:', err);
      }
    }

    // Save Search History
    if (userId) {
      await prisma.searchHistory.create({
        data: {
          userId,
          query: JSON.stringify({ origin, destination, date, time, class: classType }),
          results: allResults.slice(0, 5),
        },
      });
    }

    return new Response(JSON.stringify({
      flights: allResults,
      flexibleDates: flexibleDates || [],
      weekAverage: weekAverage
    }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Aggregate search error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch results' }), { status: 500 });
  }
}