export function computeBestValueScore(item) {
  // Normalize price (lower is better, but we need to invert)
  // We'll compute a score where higher is better
  const maxPrice = 2000000;
  const priceScore = Math.max(0, 1 - item.price / maxPrice);

  // Duration: parse duration like "PT2H30M" to minutes
  let durationMinutes = 0;
  if (item.duration) {
    const match = item.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (match) {
      const hours = parseInt(match[1] || '0');
      const minutes = parseInt(match[2] || '0');
      durationMinutes = hours * 60 + minutes;
    }
  }
  // If no duration, use a default (e.g., 120 min)
  if (!durationMinutes) durationMinutes = 120;
  const maxDuration = 600; // 10 hours
  const durationScore = Math.max(0, 1 - durationMinutes / maxDuration);

  // Stops: fewer is better
  const stopsScore = Math.max(0, 1 - item.stops / 3);

  // Weighted sum
  const score = priceScore * 0.5 + durationScore * 0.3 + stopsScore * 0.2;
  return score;
}

export function sortByBestValue(items) {
  return items
    .map((item) => ({ ...item, _score: computeBestValueScore(item) }))
    .sort((a, b) => b._score - a._score);
}

export function sortByPrice(items, ascending = true) {
  return [...items].sort((a, b) => (ascending ? a.price - b.price : b.price - a.price));
}