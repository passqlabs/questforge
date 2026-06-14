import type { SeasonDef, SpeciesDef } from './types';

/** The season Alex starts in. Persisted in AppState.currentSeasonId; the parent area can switch it. */
export const DEFAULT_SEASON_ID = 'mythical';

/** Always-available starters; included in every season's hatch pool. */
export const EVERGREEN_SEASON_ID = 'evergreen';

export const SEASONS: SeasonDef[] = [
  { id: EVERGREEN_SEASON_ID, displayName: 'Starters', order: 0 },
  { id: 'mythical', displayName: 'Mythical', order: 1 },
];

export const SPECIES: SpeciesDef[] = [
  // Evergreen starters
  { species: 'sparkpup', season: 'evergreen', displayName: 'Sparkpup', rarity: 'common', artKeyBase: 'sparkpup' },
  { species: 'pebbling', season: 'evergreen', displayName: 'Pebbling', rarity: 'common', artKeyBase: 'pebbling' },
  // Mythical season (anchors Alex's asks: vampire, skeleton, witch)
  { species: 'skeleton', season: 'mythical', displayName: 'Skeleton', rarity: 'common', artKeyBase: 'skeleton' },
  { species: 'mage-cat', season: 'mythical', displayName: 'Mage Cat', rarity: 'common', artKeyBase: 'mage-cat' },
  { species: 'fox-ranger', season: 'mythical', displayName: 'Fox Ranger', rarity: 'common', artKeyBase: 'fox-ranger' },
  { species: 'vampire', season: 'mythical', displayName: 'Vampire', rarity: 'rare', artKeyBase: 'vampire' },
  { species: 'witch', season: 'mythical', displayName: 'Witch', rarity: 'rare', artKeyBase: 'witch' },
  { species: 'dragon', season: 'mythical', displayName: 'Dragon', rarity: 'legendary', artKeyBase: 'dragon' },
];

/** Species obtainable right now: the current season plus evergreen starters. */
export function hatchPool(currentSeasonId: string): SpeciesDef[] {
  return SPECIES.filter((s) => s.season === currentSeasonId || s.season === EVERGREEN_SEASON_ID);
}

/** The guaranteed-special line-up for a milestone pick: rare/legendary of the current season. */
export function milestonePicks(currentSeasonId: string): SpeciesDef[] {
  return SPECIES.filter(
    (s) => s.season === currentSeasonId && (s.rarity === 'rare' || s.rarity === 'legendary'),
  );
}
