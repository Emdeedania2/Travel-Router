import axios from 'axios';
import { prisma } from '@/lib/db/prisma';

const PROVIDER = (process.env.FLIGHT_PROVIDER || 'tiqwa').toLowerCase();

const TIQWA_BASE_URL = process.env.TIQWA_API_BASE_URL || 'https://sandbox.tiqwa.com/v1';
const TIQWA_API_KEY = process.env.TIQWA_API_KEY || '';

const INTRAVERSE_BASE_URL = process.env.INTRAVERSE_API_BASE_URL || 'https://sandbox.intraverseafrica.com/api/v1';
const INTRAVERSE_API_KEY = process.env.INTRAVERSE_API_KEY || '';

// 15-minute TTL for live Naira domestic fares
const CACHE_TTL_MS = 15 * 60 * 1000;

export const NIGERIAN_AIRPORTS = new Set([
  'LOS', // Lagos
  'ABV', // Abuja
  'PHC', // Port Harcourt
  'KAN', // Kano
  'ENU', // Enugu
  'CBQ', // Calabar
  'QUO', // Uyo
  'BNI', // Benin City
  'QOW', // Owerri
  'ABB', // Asaba
  'KAD', // Kaduna
  'IBA', // Ibadan
  'ILR', // Ilorin
  'SKO', // Sokoto
  'MIU', // Maiduguri
  'YOL', // Yola
  'JOS', // Jos
  'GMO', // Gombe
  'AKR', // Akure
  'QRW', // Warri
  'BCU', // Bauchi
  'MDI', // Makurdi
  'MXJ', // Minna
  'KTS', // Katsina
]);

export const NIGERIAN_AIRLINES = {
  P4: { name: 'Air Peace', excessFeePerKg: 1500 },
  UN: { name: 'United Nigeria Airlines', excessFeePerKg: 1500 },
  QI: { name: 'Ibom Air', excessFeePerKg: 2000 },
  W3: { name: 'Arik Air', excessFeePerKg: 1600 },
  VK: { name: 'ValueJet', excessFeePerKg: 1500 },
  Q1: { name: 'Green Africa', excessFeePerKg: 1500 },
  N2: { name: 'Aero Contractors', excessFeePerKg: 1500 },
  NG: { name: 'Aero Contractors', excessFeePerKg: 1500 },
  OF: { name: 'Overland Airways', excessFeePerKg: 1500 },
  VM: { name: 'Max Air', excessFeePerKg: 1500 },
  '9J': { name: 'Dana Air', excessFeePerKg: 1400 },
  R2: { name: 'Rano Air', excessFeePerKg: 1500 },
};

export function isNigerianDomesticRoute(origin, destination) {
  if (!origin || !destination) return false;
  return (
    NIGERIAN_AIRPORTS.has(origin.toUpperCase()) &&
    NIGERIAN_AIRPORTS.has(destination.toUpperCase())
  );
}

export function isLocalAggregatorConfigured() {
  if (PROVIDER === 'intraverse') return Boolean(INTRAVERSE_API_KEY);
  return Boolean(TIQWA_API_KEY);
}

function mapCabin(classType) {
  const normalized = (classType || 'economy').toLowerCase();
  if (normalized === 'business' || normalized === 'c') return 'business';
  if (normalized === 'first' || normalized === 'f') return 'first';
  return 'economy';
}

function formatDuration(minutes) {
  if (!minutes || Number.isNaN(Number(minutes))) return '1h 15m';
  const total = Number(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function getAirlineMeta(code, fallbackName) {
  const upper = (code || '').toUpperCase();
  if (NIGERIAN_AIRLINES[upper]) return NIGERIAN_AIRLINES[upper];
  return { name: fallbackName || upper || 'Airline', excessFeePerKg: 1500 };
}

function normalizeTiqwaOffers(offers, { origin, destination, date }) {
  if (!Array.isArray(offers)) return [];

  return offers.map((offer, index) => {
    const outbound = offer.outbound?.[0] || offer.segments?.[0] || offer;
    const carrierCode = (
      outbound.airline_details?.code ||
      outbound.marketing_airline ||
      offer.airline_code ||
      'P4'
    ).toUpperCase();
    const meta = getAirlineMeta(carrierCode, outbound.airline_details?.name);

    const amount = Number(offer.amount || offer.total_amount || offer.price || 0);
    const departureTime = outbound.departure_time || outbound.departure_at || `${date}T08:00:00Z`;
    const arrivalTime = outbound.arrival_time || outbound.arrival_at || `${date}T09:15:00Z`;
    const stops = Math.max(0, (offer.outbound?.length || 1) - 1);

    return {
      id: offer.id ? `tiqwa-${offer.id}` : `tiqwa-${index}-${Date.now()}`,
      provider: 'tiqwa',
      airlineCode: carrierCode,
      airlineName: meta.name,
      flightNumber: String(outbound.flight_number || `${carrierCode}${100 + index}`),
      origin: origin.toUpperCase(),
      destination: destination.toUpperCase(),
      departureTime,
      arrivalTime,
      duration: formatDuration(offer.total_outbound_duration || outbound.duration),
      date,
      stops,
      price: Math.round(amount),
      currency: offer.currency || 'NGN',
      deepLink: offer.booking_url || '#',
      baggage: {
        excessFeePerKg: meta.excessFeePerKg,
      },
    };
  }).filter((f) => f.price > 0);
}

function normalizeIntraverseOffers(offers, { origin, destination, date }) {
  if (!Array.isArray(offers)) return [];

  return offers.map((offer, index) => {
    const leg = offer.itineraries?.[0]?.segments?.[0] || offer;
    const carrierCode = (leg.carrierCode || offer.airlineCode || 'P4').toUpperCase();
    const meta = getAirlineMeta(carrierCode, offer.airlineName);

    const amount = Number(offer.price?.total || offer.totalFare || offer.price || 0);
    const departureTime = leg.departure?.at || offer.departureTime || `${date}T08:00:00Z`;
    const arrivalTime = leg.arrival?.at || offer.arrivalTime || `${date}T09:15:00Z`;
    const stops = Math.max(0, (offer.itineraries?.[0]?.segments?.length || 1) - 1);

    return {
      id: offer.id ? `intraverse-${offer.id}` : `intraverse-${index}-${Date.now()}`,
      provider: 'intraverse',
      airlineCode: carrierCode,
      airlineName: meta.name,
      flightNumber: String(leg.number || `${carrierCode}${100 + index}`),
      origin: origin.toUpperCase(),
      destination: destination.toUpperCase(),
      departureTime,
      arrivalTime,
      duration: leg.duration || '1h 15m',
      date,
      stops,
      price: Math.round(amount),
      currency: offer.price?.currency || offer.currency || 'NGN',
      deepLink: offer.bookingUrl || '#',
      baggage: {
        excessFeePerKg: meta.excessFeePerKg,
      },
    };
  }).filter((f) => f.price > 0);
}

async function fetchFromAggregator({ origin, destination, date, classType, passengers = 1 }) {
  const cabin = mapCabin(classType);

  if (PROVIDER === 'intraverse') {
    const response = await axios.get(`${INTRAVERSE_BASE_URL}/flights/search`, {
      headers: {
        Authorization: `Bearer ${INTRAVERSE_API_KEY}`,
        Accept: 'application/json',
      },
      params: {
        origin: origin.toUpperCase(),
        destination: destination.toUpperCase(),
        departureDate: date,
        adults: passengers,
        cabin,
        currency: 'NGN',
      },
      timeout: 15000,
    });

    const rawOffers = response.data?.data || response.data?.flights || [];
    return normalizeIntraverseOffers(rawOffers, { origin, destination, date });
  }

  // Default: Tiqwa v1 REST API
  const response = await axios.get(`${TIQWA_BASE_URL}/flight/search`, {
    headers: {
      Authorization: `Bearer ${TIQWA_API_KEY}`,
      Accept: 'application/json',
    },
    params: {
      origin: origin.toUpperCase(),
      destination: destination.toUpperCase(),
      departure_date: date,
      adults: passengers,
      cabin,
    },
    timeout: 15000,
  });

  const rawOffers = Array.isArray(response.data) ? response.data : response.data?.data || [];
  return normalizeTiqwaOffers(rawOffers, { origin, destination, date });
}

export async function searchDomesticFlights({ origin, destination, date, classType, passengers = 1 }) {
  const cacheKey = `${PROVIDER}:${origin.toUpperCase()}:${destination.toUpperCase()}:${date}:${mapCabin(classType)}:${passengers}`;

  // 1. Check Prisma FlightCache
  try {
    const cached = await prisma.flightCache.findUnique({ where: { cacheKey } });
    if (cached && cached.expiresAt > new Date()) {
      return cached.results;
    }
    if (cached && cached.expiresAt <= new Date()) {
      await prisma.flightCache.delete({ where: { cacheKey } });
    }
  } catch (err) {
    console.error('Domestic cache read error:', err.message);
  }

  // 2. Fetch live Naira fares from local aggregator
  const flights = await fetchFromAggregator({ origin, destination, date, classType, passengers });

  // 3. Persist to Prisma FlightCache (only if we got live results)
  if (flights.length > 0) {
    try {
      await prisma.flightCache.create({
        data: {
          cacheKey,
          results: flights,
          expiresAt: new Date(Date.now() + CACHE_TTL_MS),
        },
      });
    } catch (err) {
      console.error('Domestic cache write error:', err.message);
    }
  }

  return flights;
}

export async function getDomesticWeekAveragePrice(origin, destination, targetDate) {
  const baseTime = new Date(targetDate).getTime();
  const daysAhead = [1, 2, 3, 4, 5, 6, 7].map((offset) =>
    new Date(baseTime + offset * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  const results = await Promise.all(
    daysAhead.map((d) =>
      searchDomesticFlights({ origin, destination, date: d, classType: 'economy', passengers: 1 }).catch(() => [])
    )
  );

  const lowestPerDay = results
    .map((dayFlights) => (dayFlights.length > 0 ? Math.min(...dayFlights.map((f) => f.price)) : null))
    .filter((p) => p !== null);

  if (lowestPerDay.length === 0) return null;
  const total = lowestPerDay.reduce((sum, p) => sum + p, 0);
  return Math.round(total / lowestPerDay.length);
}

export async function getDomesticFlexibleDates(origin, destination, targetDate) {
  const baseTime = new Date(targetDate).getTime();
  const offsets = [-3, -2, -1, 0, 1, 2, 3];
  const todayStr = new Date().toISOString().split('T')[0];

  const entries = await Promise.all(
    offsets.map(async (offset) => {
      const dateStr = new Date(baseTime + offset * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      if (dateStr < todayStr) {
        return { date: dateStr, price: null, isTarget: offset === 0 };
      }
      const flights = await searchDomesticFlights({
        origin,
        destination,
        date: dateStr,
        classType: 'economy',
        passengers: 1,
      }).catch(() => []);

      const minPrice = flights.length > 0 ? Math.min(...flights.map((f) => f.price)) : null;
      return { date: dateStr, price: minPrice, isTarget: offset === 0 };
    })
  );

  return entries;
}
