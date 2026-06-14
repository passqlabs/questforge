import type { Collection, Creature } from './types';
import { levelForXp, stageForLevel } from './progression';

export interface ChampionXpResult {
  collection: Collection;
  champion: Creature | null;
  leveledUp: boolean;
  evolved: boolean;
}

/** artKey is `${base}/${stage}`; recompute from the creature's existing key when the stage changes. */
function artKeyForStage(artKey: string, stage: number): string {
  return `${artKey.split('/')[0]}/${stage}`;
}

/**
 * Award engagement-XP to the active champion ONLY. Recomputes level + stage from total xp.
 * Pure: returns a new Collection. No-op (flags false, champion null) when there is no champion.
 */
export function awardChampionXp(collection: Collection, xp: number): ChampionXpResult {
  const id = collection.activeChampionId;
  if (id === null) {
    return { collection, champion: null, leveledUp: false, evolved: false };
  }
  const idx = collection.creatures.findIndex((c) => c.id === id);
  if (idx === -1) {
    return { collection, champion: null, leveledUp: false, evolved: false };
  }

  const prev = collection.creatures[idx];
  const nextXp = prev.xp + xp;
  const nextLevel = levelForXp(nextXp);
  const nextStage = stageForLevel(nextLevel);

  const champion: Creature = {
    ...prev,
    xp: nextXp,
    level: nextLevel,
    stage: nextStage,
    artKey: artKeyForStage(prev.artKey, nextStage),
  };

  const creatures = [...collection.creatures];
  creatures[idx] = champion;

  return {
    collection: { ...collection, creatures },
    champion,
    leveledUp: nextLevel > prev.level,
    evolved: nextStage > prev.stage,
  };
}

/** Switch the active champion. Ignores ids not present in the collection. Pure. */
export function setActiveChampion(collection: Collection, id: string): Collection {
  if (!collection.creatures.some((c) => c.id === id)) return collection;
  return { ...collection, activeChampionId: id };
}
