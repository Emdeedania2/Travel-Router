export function filterByTime(results, selectedTime) {
  if (!selectedTime || selectedTime === 'any') return results;

  // Parse time (e.g., "14:30")
  const [hours, minutes] = selectedTime.split(':').map(Number);
  const targetMinutes = hours * 60 + minutes;

  // First try exact hour match (14:00–14:59)
  const exact = results.filter((item) => {
    const itemTime = item.departureTime?.split('T')?.[1]?.substring(0, 5) || '';
    const [ih, im] = itemTime.split(':').map(Number);
    if (isNaN(ih) || isNaN(im)) return false;
    return ih === hours;
  });

  if (exact.length > 0) return exact;

  // Fallback: ±2 hours
  const windowMin = targetMinutes - 120;
  const windowMax = targetMinutes + 120;
  const within = results.filter((item) => {
    const itemTime = item.departureTime?.split('T')?.[1]?.substring(0, 5) || '';
    const [ih, im] = itemTime.split(':').map(Number);
    if (isNaN(ih) || isNaN(im)) return false;
    const itemMinutes = ih * 60 + im;
    return itemMinutes >= windowMin && itemMinutes <= windowMax;
  });

  if (within.length > 0) return within;

  // If still nothing, return closest 5
  return results
    .map((item) => {
      const itemTime = item.departureTime?.split('T')?.[1]?.substring(0, 5) || '';
      const [ih, im] = itemTime.split(':').map(Number);
      if (isNaN(ih) || isNaN(im)) return { ...item, diff: Infinity };
      const itemMinutes = ih * 60 + im;
      return { ...item, diff: Math.abs(itemMinutes - targetMinutes) };
    })
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 5)
    .map(({ diff, ...item }) => item);
}