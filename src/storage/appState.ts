import type { Profile, StreakState, Collection, Quest } from '../domain';
import { initialStreak } from '../domain';
import { DEFAULT_SEASON_ID } from '../domain';

/** Bumped whenever the persisted shape changes; migrate() upgrades older saves to this version. */
export const CURRENT_SCHEMA_VERSION = 2;

/** The complete persisted application state — one versioned snapshot. */
export interface AppState {
  schemaVersion: number;
  profile: Profile;
  streak: StreakState;
  collection: Collection;       // creatures + active champion (empty on fresh install)
  currentSeasonId: string;      // which season's pool eggs hatch from; parent-tunable
  quests: Quest[];              // the parent-configured quest pool
}

/** Fresh-install state for a brand-new player. */
export function defaultAppState(): AppState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: { name: '', level: 1, coins: 0, totalQuestsCompleted: 0 },
    streak: initialStreak(),
    collection: { creatures: [], activeChampionId: null },
    currentSeasonId: DEFAULT_SEASON_ID,
    quests: [],
  };
}
