export type QuestType = 'game' | 'offscreen';
export type GameKey = 'naming-sprint' | 'memory-flash' | 'word-detective';
export type Schedule = 'daily' | 'weekday' | 'manual';

export interface Quest {
  id: string;
  title: string;
  icon: string;            // emoji or sprite key for the quest card
  type: QuestType;
  gameKey?: GameKey;       // present when type === 'game'
  withParent: boolean;     // shows the "with Dad" tag
  coinReward: number;
  active: boolean;
  schedule: Schedule;
}

/** Returned by a mini-game or an off-screen check-off. Engagement is always true once attempted. */
export interface QuestResult {
  engaged: true;
  score?: number;
  personalBest?: boolean;
}

export interface Profile {
  name: string;
  level: number;           // leveling logic deferred to a later plan
  coins: number;
  totalQuestsCompleted: number;
}

export interface StreakState {
  streak: number;
  lastActiveDate: string | null;   // 'YYYY-MM-DD'
  freezeAvailable: boolean;
  daysSinceFreezeUsed: number;
}

// --- Collection & seasons ---

export type Rarity = 'common' | 'rare' | 'legendary';

/** A themed creature set. The "current" season is runtime state (AppState.currentSeasonId), not baked here. */
export interface SeasonDef {
  id: string;            // 'mythical', 'evergreen'
  displayName: string;   // 'Mythical', 'Starters'
  order: number;         // sort order on the collection screen
}

/** Static definition of a collectible species. Data, not logic — adding one is a data + sprite drop. */
export interface SpeciesDef {
  species: string;       // stable id, e.g. 'vampire'
  season: string;        // SeasonDef.id this belongs to
  displayName: string;   // 'Vampire'
  rarity: Rarity;
  artKeyBase: string;    // usually === species; full artKey is `${artKeyBase}/${stage}`
}

/** A creature Alex owns. Levels + evolves from engagement-XP earned while it is the active champion. */
export interface Creature {
  id: string;
  species: string;       // -> SpeciesDef.species
  season: string;        // denormalised for grouping without a catalogue lookup
  name: string;          // Alex can rename; defaults to species displayName
  xp: number;            // cumulative engagement-XP
  level: number;         // derived from xp (stored for display)
  stage: number;         // 0..MAX_STAGE, derived from level
  artKey: string;        // `${artKeyBase}/${stage}` — swappable without logic change
  obtainedDate: string;  // 'YYYY-MM-DD'
}

/** The whole collection plus which creature is the active champion. */
export interface Collection {
  creatures: Creature[];
  activeChampionId: string | null;   // null only while the collection is empty
}
