import type { Collection, Creature, SeasonDef } from './types';
import { SEASONS, SPECIES } from './catalogue';

/** Append a creature. If the collection was empty, the newcomer becomes the active champion. */
export function addCreature(collection: Collection, creature: Creature): Collection {
  return {
    creatures: [...collection.creatures, creature],
    activeChampionId: collection.activeChampionId ?? creature.id,
  };
}

export interface SeasonGroup {
  season: SeasonDef;
  creatures: Creature[];
}

/** All catalogue seasons (sorted by order), each with the owned creatures that belong to it. */
export function groupBySeason(collection: Collection): SeasonGroup[] {
  return [...SEASONS]
    .sort((a, b) => a.order - b.order)
    .map((season) => ({
      season,
      creatures: collection.creatures.filter((c) => c.season === season.id),
    }));
}

/** Owned distinct species vs total species defined for a season — powers "Mythical 1/6". */
export function seasonProgress(collection: Collection, seasonId: string): { owned: number; total: number } {
  const total = SPECIES.filter((s) => s.season === seasonId).length;
  const owned = new Set(
    collection.creatures.filter((c) => c.season === seasonId).map((c) => c.species),
  ).size;
  return { owned, total };
}
