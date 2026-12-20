import {
  searchFlights as searchTravelpayoutsFlights,
  getAirports,
  getAirlines,
  getWeekAveragePrice as getTravelpayoutsWeekAveragePrice,
  getFlexibleDates as getTravelpayoutsFlexibleDates,
} from './travelpayouts-client.js';
import {
  isNigerianDomesticRoute,
  isLocalAggregatorConfigured,
  searchDomesticFlights,
  getDomesticWeekAveragePrice,
  getDomesticFlexibleDates,
} from './nigeria-flights-client.js';

export { getFlightStatus } from './aviationstack-client.js';
export { getAirports, getAirlines };

export async function searchFlights(params) {
  const { origin, destination } = params || {};
  if (isNigerianDomesticRoute(origin, destination) && isLocalAggregatorConfigured()) {
    return searchDomesticFlights(params);
  }
  return searchTravelpayoutsFlights(params);
}

export async function getWeekAveragePrice(origin, destination, targetDate) {
  if (isNigerianDomesticRoute(origin, destination) && isLocalAggregatorConfigured()) {
    return getDomesticWeekAveragePrice(origin, destination, targetDate);
  }
  return getTravelpayoutsWeekAveragePrice(origin, destination, targetDate);
}

export async function getFlexibleDates(origin, destination, targetDate) {
  if (isNigerianDomesticRoute(origin, destination) && isLocalAggregatorConfigured()) {
    return getDomesticFlexibleDates(origin, destination, targetDate);
  }
  return getTravelpayoutsFlexibleDates(origin, destination, targetDate);
}
