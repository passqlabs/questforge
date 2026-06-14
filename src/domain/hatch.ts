import type { Creature, Rarity, SpeciesDef } from './types';

/** Relative hatch likelihood by rarity. Higher = more common. Tunable balance knob. */
export const RARITY_WEIGHT: Record<Rarity, number> = {
  common: 70,
  rare: 25,
  legendary: 5,
};

/** Build a brand-new owned creature from a species at level 1 / stage 0. Pure. */
export function createCreatureFromSpecies(
  species: SpeciesDef,
  opts: { id: string; name: string; date: string },
): Creature {
  return {
    id: opts.id,
    species: species.species,
    season: species.season,
    name: opts.name.trim() === '' ? species.displayName : opts.name,
    xp: 0,
    level: 1,
    stage: 0,
    artKey: `${species.artKeyBase}/0`,
    obtainedDate: opts.date,
  };
}

/**
 * Pick a species from the pool, weighted by rarity, using an injected rng (() => [0,1)).
 * Injecting rng keeps this pure + deterministically testable. Throws on an empty pool.
 */
export function hatchEgg(pool: SpeciesDef[], rng: () => number): SpeciesDef {
  if (pool.length === 0) throw new Error('hatchEgg: empty pool');

  const total = pool.reduce((sum, s) => sum + RARITY_WEIGHT[s.rarity], 0);
  let roll = rng() * total;
  for (const species of pool) {
    roll -= RARITY_WEIGHT[species.rarity];
    if (roll < 0) return species;
  }
  return pool[pool.length - 1]; // floating-point safety net
}
