import axios from 'axios';

const API_KEY = process.env.AVIATIONSTACK_API_KEY;
const BASE_URL = 'http://api.aviationstack.com/v1';

export async function getFlightStatus(flightId) {
  if (!API_KEY) {
    throw new Error('Aviationstack API key not configured');
  }

  try {
    const response = await axios.get(`${BASE_URL}/flights`, {
      params: {
        access_key: API_KEY,
        flight_iata: flightId,
        limit: 1,
      },
    });
    const data = response.data;
    if (data.data && data.data.length > 0) {
      const flight = data.data[0];
      return {
        flightId: flight.flight.iata || flightId,
        status: flight.flight_status || 'unknown',
        departure: {
          airport: flight.departure.airport,
          iata: flight.departure.iata,
          scheduled: flight.departure.scheduled,
          actual: flight.departure.actual,
          delay: flight.departure.delay,
        },
        arrival: {
          airport: flight.arrival.airport,
          iata: flight.arrival.iata,
          scheduled: flight.arrival.scheduled,
          actual: flight.arrival.actual,
          delay: flight.arrival.delay,
        },
        airline: flight.airline.name,
        flightNumber: flight.flight.number,
      };
    }
    return { flightId, status: 'unknown' };
  } catch (error) {
    console.error('Aviationstack error:', error);
    throw new Error('Failed to fetch flight status');
  }
}