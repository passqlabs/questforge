import { describe, it, expect } from 'vitest';
import { defaultQuestPool } from './seedQuests';

describe('defaultQuestPool', () => {
  it('returns six active quests with unique ids', () => {
    const pool = defaultQuestPool();
    expect(pool).toHaveLength(6);
    expect(pool.every((q) => q.active)).toBe(true);
    expect(new Set(pool.map((q) => q.id)).size).toBe(6);
  });

  it('marks game quests with a gameKey and off-screen tasks without one', () => {
    const pool = defaultQuestPool();
    const games = pool.filter((q) => q.type === 'game');
    expect(games.length).toBeGreaterThan(0);
    expect(games.every((q) => q.gameKey !== undefined)).toBe(true);
    expect(pool.filter((q) => q.type === 'offscreen').every((q) => q.gameKey === undefined)).toBe(true);
  });

  it('returns a fresh array each call', () => {
    expect(defaultQuestPool()).not.toBe(defaultQuestPool());
  });
});
