/**
 * Today's local date as 'YYYY-MM-DD'. The single wall-clock read in the app —
 * isolated here so the domain + reducer stay pure and deterministically testable.
 */
export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
