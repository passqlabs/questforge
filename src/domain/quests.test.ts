import { describe, it, expect } from 'vitest';
import { selectDailyQuests } from './quests';
import type { Quest } from './types';

function q(id: string, over: Partial<Quest> = {}): Quest {
  return {
    id, title: id, icon: '⭐', type: 'offscreen', withParent: false,
    coinReward: 10, active: true, schedule: 'daily', ...over,
  };
}

describe('selectDailyQuests', () => {
  it('returns all eligible quests when fewer than the count', () => {
    const pool = [q('a'), q('b')];
    expect(selectDailyQuests(pool, 4, '2026-06-03').map(x => x.id).sort()).toEqual(['a', 'b']);
  });

  it('excludes inactive quests', () => {
    const pool = [q('a'), q('b', { active: false })];
    expect(selectDailyQuests(pool, 4, '2026-06-03').map(x => x.id)).toEqual(['a']);
  });

  it('excludes manual-schedule quests from auto-selection', () => {
    const pool = [q('a'), q('m', { schedule: 'manual' })];
    expect(selectDailyQuests(pool, 4, '2026-06-03').map(x => x.id)).toEqual(['a']);
  });

  it('includes weekday quests on a Monday (2026-06-01)', () => {
    const pool = [q('wd', { schedule: 'weekday' })];
    expect(selectDailyQuests(pool, 4, '2026-06-01').map(x => x.id)).toEqual(['wd']);
  });

  it('excludes weekday quests on a Sunday (2026-06-07)', () => {
    const pool = [q('wd', { schedule: 'weekday' })];
    expect(selectDailyQuests(pool, 4, '2026-06-07')).toEqual([]);
  });

  it('caps the result at count', () => {
    const pool = [q('a'), q('b'), q('c'), q('d'), q('e')];
    expect(selectDailyQuests(pool, 3, '2026-06-03')).toHaveLength(3);
  });

  it('is deterministic for the same date but rotates across dates', () => {
    const pool = [q('a'), q('b'), q('c'), q('d'), q('e')];
    const day1 = selectDailyQuests(pool, 3, '2026-06-03').map(x => x.id);
    const day1Again = selectDailyQuests(pool, 3, '2026-06-03').map(x => x.id);
    const day2 = selectDailyQuests(pool, 3, '2026-06-04').map(x => x.id);
    expect(day1).toEqual(day1Again);           // deterministic
    expect(day1).not.toEqual(day2);            // rotates day to day
  });
});
