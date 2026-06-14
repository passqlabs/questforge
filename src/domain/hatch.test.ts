import { describe, it, expect } from 'vitest';
import { createCreatureFromSpecies, hatchEgg, RARITY_WEIGHT } from './hatch';
import type { SpeciesDef } from './types';

const vampire: SpeciesDef = {
  species: 'vampire', season: 'mythical', displayName: 'Vampire', rarity: 'rare', artKeyBase: 'vampire',
};
const skeleton: SpeciesDef = {
  species: 'skeleton', season: 'mythical', displayName: 'Skeleton', rarity: 'common', artKeyBase: 'skeleton',
};

describe('createCreatureFromSpecies', () => {
  it('builds a fresh level-1, stage-0 creature with a stage-0 artKey', () => {
    const c = createCreatureFromSpecies(vampire, { id: 'c1', name: 'Fang', date: '2026-06-06' });
    expect(c).toMatchObject({
      id: 'c1', species: 'vampire', season: 'mythical', name: 'Fang',
      xp: 0, level: 1, stage: 0, artKey: 'vampire/0', obtainedDate: '2026-06-06',
    });
  });

  it('defaults the name to the species displayName when name is empty', () => {
    const c = createCreatureFromSpecies(vampire, { id: 'c2', name: '', date: '2026-06-06' });
    expect(c.name).toBe('Vampire');
  });
});

describe('hatchEgg', () => {
  const pool = [skeleton, vampire]; // weights: common 70, rare 25

  it('picks by cumulative rarity weight using the injected rng', () => {
    expect(hatchEgg(pool, () => 0).species).toBe('skeleton');
    expect(hatchEgg(pool, () => 69 / 95).species).toBe('skeleton');
    expect(hatchEgg(pool, () => 80 / 95).species).toBe('vampire');
    expect(hatchEgg(pool, () => 0.999).species).toBe('vampire');
  });

  it('exposes the rarity weights it uses', () => {
    expect(RARITY_WEIGHT.common).toBeGreaterThan(RARITY_WEIGHT.rare);
    expect(RARITY_WEIGHT.rare).toBeGreaterThan(RARITY_WEIGHT.legendary);
  });

  it('throws on an empty pool', () => {
    expect(() => hatchEgg([], () => 0)).toThrow();
  });
});
