const MS_PER_DAY = 86_400_000;

function toUtcMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

/** Whole days from `b` to `a` (a - b). Positive when a is later. */
export function diffDays(a: string, b: string): number {
  return Math.round((toUtcMs(a) - toUtcMs(b)) / MS_PER_DAY);
}

/** 0 = Sunday … 6 = Saturday. */
export function dayOfWeek(date: string): number {
  return new Date(toUtcMs(date)).getUTCDay();
}

/** 0-based day index within the year (Jan 1 = 0). */
export function dayOfYear(date: string): number {
  const year = new Date(toUtcMs(date)).getUTCFullYear();
  return Math.floor((toUtcMs(date) - toUtcMs(`${year}-01-01`)) / MS_PER_DAY);
}
