import { describe, it, expect } from 'vitest';
import { SEASONS, SPECIES, DEFAULT_SEASON_ID, hatchPool, milestonePicks } from './catalogue';

describe('catalogue integrity', () => {
  it('has a season for every species', () => {
    const seasonIds = new Set(SEASONS.map((s) => s.id));
    for (const sp of SPECIES) expect(seasonIds.has(sp.season)).toBe(true);
  });

  it('has unique species ids and a non-empty artKeyBase each', () => {
    const ids = SPECIES.map((s) => s.species);
    expect(new Set(ids).size).toBe(ids.length);
    for (const sp of SPECIES) expect(sp.artKeyBase.length).toBeGreaterThan(0);
  });

  it('includes the default season and an evergreen season', () => {
    const ids = SEASONS.map((s) => s.id);
    expect(ids).toContain(DEFAULT_SEASON_ID);
    expect(ids).toContain('evergreen');
  });
});

describe('hatchPool', () => {
  it('is the current season plus evergreen, and nothing else', () => {
    const pool = hatchPool('mythical');
    const seasons = new Set(pool.map((s) => s.season));
    expect(seasons.has('mythical')).toBe(true);
    expect(seasons.has('evergreen')).toBe(true);
    expect([...seasons].every((s) => s === 'mythical' || s === 'evergreen')).toBe(true);
    expect(pool.length).toBeGreaterThan(0);
  });
});

describe('milestonePicks', () => {
  it('offers only rare/legendary creatures from the current season', () => {
    const picks = milestonePicks('mythical');
    expect(picks.length).toBeGreaterThan(0);
    for (const sp of picks) {
      expect(sp.season).toBe('mythical');
      expect(sp.rarity === 'rare' || sp.rarity === 'legendary').toBe(true);
    }
  });
});
