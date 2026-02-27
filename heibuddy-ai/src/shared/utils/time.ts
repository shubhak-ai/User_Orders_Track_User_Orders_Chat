/** Returns time-of-day category based on hour (IST) */
export function getTimeOfDay(hour?: number): string {
  const h = hour ?? new Date().getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 21) return 'evening';
  return 'night';
}

/** Returns day type (weekday/weekend) based on day of week */
export function getDayType(day?: number): string {
  const d = day ?? new Date().getDay();
  return d === 0 || d === 6 ? 'weekend' : 'weekday';
}
