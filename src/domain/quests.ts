import type { Quest } from './types';
import { dayOfWeek, dayOfYear } from './date';

function isEligible(quest: Quest, date: string): boolean {
  if (!quest.active) return false;
  if (quest.schedule === 'manual') return false;
  if (quest.schedule === 'daily') return true;
  // 'weekday' — Monday(1) to Friday(5)
  const dow = dayOfWeek(date);
  return dow >= 1 && dow <= 5;
}

/**
 * Picks up to `count` quests for a given day. Deterministic per date (no randomness),
 * but rotates the selection day to day so the board varies. Manual + inactive quests excluded.
 */
export function selectDailyQuests(pool: Quest[], count: number, date: string): Quest[] {
  const eligible = pool
    .filter((q) => isEligible(q, date))
    .sort((a, b) => a.id.localeCompare(b.id));

  if (eligible.length <= count) return eligible;

  const offset = dayOfYear(date) % eligible.length;
  const rotated = [...eligible.slice(offset), ...eligible.slice(0, offset)];
  return rotated.slice(0, count);
}
