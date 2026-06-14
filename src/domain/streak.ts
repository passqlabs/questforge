import type { StreakState } from './types';
import { diffDays } from './date';

/** Consecutive completions needed before a spent freeze is restored. */
export const FREEZE_REPLENISH_DAYS = 5;

export function initialStreak(): StreakState {
  return { streak: 0, lastActiveDate: null, freezeAvailable: true, daysSinceFreezeUsed: FREEZE_REPLENISH_DAYS };
}

/**
 * Records that Alex completed his daily set on `today`. Forgiving by design:
 * - same day again → no change (idempotent)
 * - consecutive day → streak + 1
 * - exactly one missed day + freeze available → bridge it (spend freeze), streak + 1
 * - otherwise → streak resets to 1
 * The freeze replenishes after FREEZE_REPLENISH_DAYS consecutive completions since it was spent.
 */
export function recordDailyCompletion(state: StreakState, today: string): StreakState {
  if (state.lastActiveDate === null) {
    return { streak: 1, lastActiveDate: today, freezeAvailable: state.freezeAvailable, daysSinceFreezeUsed: state.daysSinceFreezeUsed };
  }

  const gap = diffDays(today, state.lastActiveDate);

  if (gap === 0) return state; // already completed today

  if (gap === 1) {
    return advance(state, today);
  }

  if (gap === 2 && state.freezeAvailable) {
    // bridge the single missed day by spending the freeze
    return { streak: state.streak + 1, lastActiveDate: today, freezeAvailable: false, daysSinceFreezeUsed: 0 };
  }

  // unbridgeable gap (or no freeze): reset, but don't consume a freeze
  return { streak: 1, lastActiveDate: today, freezeAvailable: state.freezeAvailable, daysSinceFreezeUsed: state.daysSinceFreezeUsed };
}

/** Consecutive-day advance, handling freeze replenishment. */
function advance(state: StreakState, today: string): StreakState {
  const daysSinceFreezeUsed = state.daysSinceFreezeUsed + 1;
  const replenished = state.freezeAvailable || daysSinceFreezeUsed >= FREEZE_REPLENISH_DAYS;
  return {
    streak: state.streak + 1,
    lastActiveDate: today,
    freezeAvailable: replenished,
    daysSinceFreezeUsed,
  };
}
