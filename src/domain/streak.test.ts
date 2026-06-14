import { describe, it, expect } from 'vitest';
import { recordDailyCompletion, FREEZE_REPLENISH_DAYS, initialStreak } from './streak';
import type { StreakState } from './types';

describe('recordDailyCompletion', () => {
  it('starts a streak at 1 on the first ever completion', () => {
    const next = recordDailyCompletion(initialStreak(), '2026-06-03');
    expect(next.streak).toBe(1);
    expect(next.lastActiveDate).toBe('2026-06-03');
  });

  it('increments on a consecutive day', () => {
    const s: StreakState = { streak: 3, lastActiveDate: '2026-06-02', freezeAvailable: true, daysSinceFreezeUsed: 9 };
    expect(recordDailyCompletion(s, '2026-06-03').streak).toBe(4);
  });

  it('is idempotent when completed again the same day', () => {
    const s: StreakState = { streak: 4, lastActiveDate: '2026-06-03', freezeAvailable: true, daysSinceFreezeUsed: 9 };
    expect(recordDailyCompletion(s, '2026-06-03')).toEqual(s);
  });

  it('bridges a single missed day using the freeze, keeping the streak alive', () => {
    // last active 2026-06-01, missed 06-02, completing 06-03
    const s: StreakState = { streak: 5, lastActiveDate: '2026-06-01', freezeAvailable: true, daysSinceFreezeUsed: 9 };
    const next = recordDailyCompletion(s, '2026-06-03');
    expect(next.streak).toBe(6);
    expect(next.freezeAvailable).toBe(false);
    expect(next.daysSinceFreezeUsed).toBe(0);
  });

  it('resets to 1 after a single missed day when no freeze is available', () => {
    const s: StreakState = { streak: 5, lastActiveDate: '2026-06-01', freezeAvailable: false, daysSinceFreezeUsed: 2 };
    expect(recordDailyCompletion(s, '2026-06-03').streak).toBe(1);
  });

  it('resets to 1 after a gap of two or more missed days even with a freeze', () => {
    // last active 2026-06-01, missed 06-02 and 06-03, completing 06-04
    const s: StreakState = { streak: 5, lastActiveDate: '2026-06-01', freezeAvailable: true, daysSinceFreezeUsed: 9 };
    const next = recordDailyCompletion(s, '2026-06-04');
    expect(next.streak).toBe(1);
    expect(next.freezeAvailable).toBe(true); // freeze not spent on an unbridgeable gap
  });

  it('spends the freeze to bridge a gap, then replenishes after 5 consecutive days', () => {
    // Day 1: first completion
    let s = recordDailyCompletion(initialStreak(), '2026-06-01');
    // miss 06-02; complete 06-03 → bridge using freeze
    s = recordDailyCompletion(s, '2026-06-03');
    expect(s.freezeAvailable).toBe(false);
    // 4 more consecutive days: 06-04..06-07 — still no freeze until the 5th consecutive
    s = recordDailyCompletion(s, '2026-06-04');
    s = recordDailyCompletion(s, '2026-06-05');
    s = recordDailyCompletion(s, '2026-06-06');
    s = recordDailyCompletion(s, '2026-06-07');
    expect(s.freezeAvailable).toBe(false);
    s = recordDailyCompletion(s, '2026-06-08'); // 5th consecutive since freeze spent
    expect(s.freezeAvailable).toBe(true);
  });

  it('replenishes the freeze after FREEZE_REPLENISH_DAYS consecutive completions', () => {
    // freeze currently unavailable, 4 days since used; one more consecutive day makes 5 → replenish
    expect(FREEZE_REPLENISH_DAYS).toBe(5);
    const s: StreakState = { streak: 4, lastActiveDate: '2026-06-02', freezeAvailable: false, daysSinceFreezeUsed: 4 };
    const next = recordDailyCompletion(s, '2026-06-03');
    expect(next.freezeAvailable).toBe(true);
    expect(next.daysSinceFreezeUsed).toBe(5);
  });
});
