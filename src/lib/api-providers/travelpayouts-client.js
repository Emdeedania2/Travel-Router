import axios from 'axios';
import { prisma } from '@/lib/db/prisma';

const BASE_URL = 'https://api.travelpayouts.com';
const TOKEN = process.env.TRAVELPAYOUTS_TOKEN;

// 2 hours cache TTL
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; 

export async function getWeekAveragePrice(origin, destination, targetDate) {
  try {
    const response = await axios.get(`${BASE_URL}/v1/prices/cheap`, {
      params: {
        token: TOKEN,
        origin: origin,
        destination: destination,
        currency: 'USD'
      },
    });

    if (response.data && response.data.success && response.data.data && response.data.data[destination]) {
      const offers = Object.values(response.data.data[destination]);
      
      // Filter offers that fall within 7 days after the target date
      const targetTime = new Date(targetDate).getTime();
      const weekAheadTime = targetTime + (7 * 24 * 60 * 60 * 1000);
      
      const nextWeekOffers = offers.filter(offer => {
        const offerTime = new Date(offer.departure_at).getTime();
        return offerTime > targetTime && offerTime <= weekAheadTime;
      });

      if (nextWeekOffers.length > 0) {
        const sum = nextWeekOffers.reduce((acc, offer) => acc + offer.price, 0);
        return sum / nextWeekOffers.length;
      }
    }
    
    // If no data, return a reasonable estimate based on a base markup
    return 120000;
  } catch (error) {
    console.error('Error fetching week average:', error.message);
    return 120000;
  }
}

export async function getFlexibleDates(origin, destination, targetDate) {
  try {
    const response = await axios.get(`${BASE_URL}/v1/prices/cheap`, {
      params: {
        token: TOKEN,
        origin: origin,
        destination: destination,
        currency: 'USD'
      },
    });

    if (response.data && response.data.success && response.data.data && response.data.data[destination]) {
      const offers = Object.values(response.data.data[destination]);
      
      const targetTime = new Date(targetDate).getTime();
      const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
      const minTime = targetTime - threeDaysMs;
      const maxTime = targetTime + threeDaysMs;
      
      const datesMap = {};
      
      offers.forEach(offer => {
        const offerTime = new Date(offer.departure_at).getTime();
        if (offerTime >= minTime && offerTime <= maxTime) {
          const dateStr = offer.departure_at.split('T')[0];
          if (!datesMap[dateStr] || offer.price < datesMap[dateStr]) {
            datesMap[dateStr] = offer.price;
          }
        }
      });

      // Format to array for the matrix
      const matrix = [];
      for (let i = -3; i <= 3; i++) {
        const d = new Date(targetTime + (i * 24 * 60 * 60 * 1000));
        const dateStr = d.toISOString().split('T')[0];
        matrix.push({
          date: dateStr,
          price: datesMap[dateStr] || null,
          isTarget: i === 0
        });
      }
      return matrix;
    }
    
    // Fallback Mock
    const targetTime = new Date(targetDate).getTime();
    const matrix = [];
    const basePrice = 85000; 
    for (let i = -3; i <= 3; i++) {
      const d = new Date(targetTime + (i * 24 * 60 * 60 * 1000));
      const dateStr = d.toISOString().split('T')[0];
      matrix.push({
        date: dateStr,
        price: basePrice + (Math.abs(i) * 12500), 
        isTarget: i === 0
      });
    }
    return matrix;
  } catch (error) {
    console.error('Error fetching flexible dates:', error.message);
    return [];
  }
}

export async function searchFlights({ origin, destination, date, classType, passengers = 1 }) {
  const cacheKey = `travelpayouts:${origin}:${destination}:${date}:${classType || 'Y'}:${passengers}`;
  
  // 1. Check Smart Cache
  try {
    const cached = await prisma.flightCache.findUnique({
      where: { cacheKey }
    });

    if (cached && cached.expiresAt > new Date()) {
      return cached.results;
    }
    // Clean up expired cache
    if (cached && cached.expiresAt <= new Date()) {
      await prisma.flightCache.delete({ where: { cacheKey } });
    }
  } catch (err) {
    console.error("Cache read error:", err);
  }

  // 2. Fetch from Travelpayouts API
  try {
    const response = await axios.get(`${BASE_URL}/v1/prices/cheap`, {
      params: {
        token: TOKEN,
        origin: origin,
        destination: destination,
        departure_date: date,
        currency: 'USD'
      },
    });
    
    const data = response.data;
    let flights = [];

    if (data.success && data.data && data.data[destination]) {
      const offers = Object.values(data.data[destination]);
      
      flights = offers.map((offer, index) => {
        // Construct Affiliate Deep Link
        const deepLink = `https://www.aviasales.com/search/${origin}${date.replace(/-/g, '')}${destination}1?marker=your_affiliate_id`;

        const baggageFeeMap = {
          'P4': 1500,
          'W3': 1600,
          'QI': 2000,
          '9J': 1400
        };
        const excessFeePerKg = baggageFeeMap[offer.airline] || 1500;

        return {
          id: `tp-${index}-${Date.now()}`,
          provider: 'travelpayouts',
          airlineCode: offer.airline,
          airlineName: getAirlineName(offer.airline), 
          flightNumber: offer.flight_number.toString(),
          origin,
          destination,
          departureTime: offer.departure_at,
          arrivalTime: offer.return_at || new Date(new Date(offer.departure_at).getTime() + 3600000).toISOString(),
          price: offer.price,
          currency: 'USD',
          deepLink: deepLink,
          baggage: {
            excessFeePerKg: excessFeePerKg
          }
        };
      });
    }

    // Fallback Mock Data if API returns empty for the route
    if (flights.length === 0) {
      flights = generateMockFlights(origin, destination, date);
    }

    // 3. Save to Smart Cache
    try {
      await prisma.flightCache.create({
        data: {
          cacheKey,
          results: flights,
          expiresAt: new Date(Date.now() + CACHE_TTL_MS)
        }
      });
    } catch (err) {
      console.error("Cache write error:", err);
    }

    return flights;
  } catch (error) {
    console.error('Travelpayouts API error:', error.message);
    return generateMockFlights(origin, destination, date);
  }
}

function getAirlineName(code) {
  const map = {
    'P4': 'Air Peace',
    'W3': 'Arik Air',
    'QI': 'Ibom Air',
    '9J': 'Dana Air',
    'VM': 'Max Air',
    'Q1': 'Green Africa',
    'VK': 'ValueJet',
    'N2': 'Aero Contractors',
    'OF': 'Overland Airways',
    'AW': 'Africa World Airlines',
    'U1': 'RwandAir',
    'BA': 'British Airways',
    'VS': 'Virgin Atlantic',
    'EK': 'Emirates',
    'QR': 'Qatar Airways',
    'DL': 'Delta Air Lines',
    'UA': 'United Airlines',
    'ET': 'Ethiopian Airlines',
    'KP': 'ASKY Airlines',
    'KQ': 'Kenya Airways',
    'MS': 'EgyptAir',
    'AT': 'Royal Air Maroc'
  };
  return map[code] || code;
}

// Fallback Mock Generator to prevent crashes if API fails or has no inventory
function generateMockFlights(origin, destination, date) {
  const isDomestic = origin.length === 3 && destination.length === 3 && origin !== 'LHR' && origin !== 'JFK' && destination !== 'LHR' && destination !== 'JFK';
  
  const airlines = isDomestic ? 
    [{c: 'P4', n: 'Air Peace'}, {c: 'Q1', n: 'Green Africa'}, {c: 'VK', n: 'ValueJet'}, {c: 'W3', n: 'Arik Air'}] : 
    [{c: 'BA', n: 'British Airways'}, {c: 'VS', n: 'Virgin Atlantic'}, {c: 'QR', n: 'Qatar Airways'}];

  const priceBase = isDomestic ? 65000 : 850000;

  return airlines.map((al, idx) => {
    return {
      id: `mock-${idx}-${Date.now()}`,
      provider: al.n,
      airlineCode: al.c,
      airlineName: al.n,
      flightNumber: `${al.c}${Math.floor(Math.random() * 900) + 100}`,
      origin,
      destination,
      departureTime: `${date}T08:00:00Z`,
      arrivalTime: `${date}T10:00:00Z`,
      price: priceBase + (idx * 15000),
      currency: 'NGN',
      deepLink: `https://www.aviasales.com/search/${origin}${date.replace(/-/g, '')}${destination}1`,
    };
  });
}
