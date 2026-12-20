export function formatBaggageInfo(baggage) {
  if (!baggage) return null;
  return {
    freeAllowance: `${baggage.freeAllowanceKg}kg`,
    excessFee: `₦${baggage.excessFeePerKg.toLocaleString()}/kg`,
    currency: baggage.currency || 'NGN',
    provider: baggage.providerName || baggage.provider,
  };
}

export function getBaggageDisclaimer() {
  return 'Baggage fees vary by route, ticket type, and airline policies. The fees shown are estimates based on standard rates. Always verify with the airline/train operator before booking.';
}