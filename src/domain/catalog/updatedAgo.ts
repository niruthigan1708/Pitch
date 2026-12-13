const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "Updated just now", "Updated 5 min ago", "Updated 3 h ago", "Updated 2 days ago". */
export function updatedAgo(updatedAt: number, now: number): string {
  const age = now - updatedAt;
  if (age < MINUTE) {
    return 'Updated just now';
  }
  if (age < HOUR) {
    return `Updated ${Math.floor(age / MINUTE)} min ago`;
  }
  if (age < DAY) {
    return `Updated ${Math.floor(age / HOUR)} h ago`;
  }
  const days = Math.floor(age / DAY);
  return `Updated ${days} ${days === 1 ? 'day' : 'days'} ago`;
}
