import type { Quest, QuestResult } from './types';

/** Bonus coins for beating a personal best. Engagement is what's rewarded; this is a small extra. */
export const PERSONAL_BEST_BONUS = 5;

/**
 * Coins for completing a quest. Engagement-based: completing the attempt earns the
 * full reward regardless of score. A personal best adds a small bonus. Score never reduces payout.
 */
export function coinsForQuest(quest: Quest, result?: QuestResult): number {
  let coins = quest.coinReward;
  if (result?.personalBest) coins += PERSONAL_BEST_BONUS;
  return coins;
}
