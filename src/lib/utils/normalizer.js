export function normalizeFlight(flight) {
  return {
    id: flight.id || `${flight.airlineCode}-${flight.date}`,
    provider: 'flight',
    origin: flight.origin,
    destination: flight.destination,
    departureTime: flight.departureTime || '',
    arrivalTime: flight.arrivalTime || '',
    date: flight.date,
    price: parseFloat(flight.price),
    currency: flight.currency || 'USD',
    duration: flight.duration || '',
    stops: flight.stops || 0,
    airlineCode: flight.airlineCode,
    class: flight.class || 'economy',
    bookingUrl: flight.bookingUrl || '',
    logo: flight.logo || '',
    raw: flight,
  };
}