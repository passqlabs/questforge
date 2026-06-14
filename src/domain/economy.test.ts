import { describe, it, expect } from 'vitest';
import { coinsForQuest, PERSONAL_BEST_BONUS } from './economy';
import type { Quest, QuestResult } from './types';

const baseQuest: Quest = {
  id: 'q1', title: 'Naming Sprint', icon: '⚡', type: 'game',
  gameKey: 'naming-sprint', withParent: false, coinReward: 15,
  active: true, schedule: 'daily',
};

describe('coinsForQuest', () => {
  it('awards the full quest reward for simply completing (engagement)', () => {
    const result: QuestResult = { engaged: true };
    expect(coinsForQuest(baseQuest, result)).toBe(15);
  });

  it('awards the same reward with no result (off-screen tick-off)', () => {
    expect(coinsForQuest(baseQuest)).toBe(15);
  });

  it('adds the personal-best bonus on top', () => {
    const result: QuestResult = { engaged: true, personalBest: true };
    expect(coinsForQuest(baseQuest, result)).toBe(15 + PERSONAL_BEST_BONUS);
  });

  it('never reduces coins for a low score — score does not affect payout', () => {
    const result: QuestResult = { engaged: true, score: 0 };
    expect(coinsForQuest(baseQuest, result)).toBe(15);
  });
});
