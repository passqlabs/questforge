import { describe, it, expect } from 'vitest';
import { addCreature, groupBySeason, seasonProgress } from './collection';
import type { Collection, Creature } from './types';

function makeCreature(id: string, species = 'sparkpup', season = 'evergreen'): Creature {
  return { id, species, season, name: id, xp: 0, level: 1, stage: 0, artKey: `${species}/0`, obtainedDate: '2026-06-07' };
}

describe('addCreature', () => {
  it('auto-activates the first creature added to an empty collection', () => {
    const empty: Collection = { creatures: [], activeChampionId: null };
    const next = addCreature(empty, makeCreature('a'));
    expect(next.creatures).toHaveLength(1);
    expect(next.activeChampionId).toBe('a');
  });

  it('appends without changing the active champion when one already exists', () => {
    const start: Collection = { creatures: [makeCreature('a')], activeChampionId: 'a' };
    const next = addCreature(start, makeCreature('b'));
    expect(next.creatures.map((c) => c.id)).toEqual(['a', 'b']);
    expect(next.activeChampionId).toBe('a');
  });

  it('does not mutate the input collection', () => {
    const start: Collection = { creatures: [], activeChampionId: null };
    addCreature(start, makeCreature('a'));
    expect(start.creatures).toHaveLength(0);
    expect(start.activeChampionId).toBeNull();
  });
});

describe('groupBySeason', () => {
  it('returns all catalogue seasons in order, with matching creatures grouped', () => {
    const collection: Collection = {
      creatures: [makeCreature('a', 'sparkpup', 'evergreen'), makeCreature('v', 'vampire', 'mythical')],
      activeChampionId: 'a',
    };
    const groups = groupBySeason(collection);
    expect(groups.map((g) => g.season.id)).toEqual(['evergreen', 'mythical']);
    expect(groups[0].creatures.map((c) => c.id)).toEqual(['a']);
    expect(groups[1].creatures.map((c) => c.id)).toEqual(['v']);
  });

  it('includes seasons with no owned creatures (empty arrays)', () => {
    const groups = groupBySeason({ creatures: [], activeChampionId: null });
    expect(groups).toHaveLength(2);
    expect(groups.every((g) => g.creatures.length === 0)).toBe(true);
  });
});

describe('seasonProgress', () => {
  it('counts distinct owned species over the catalogue total for a season', () => {
    const collection: Collection = {
      creatures: [makeCreature('v', 'vampire', 'mythical')],
      activeChampionId: 'v',
    };
    expect(seasonProgress(collection, 'mythical')).toEqual({ owned: 1, total: 6 });
    expect(seasonProgress(collection, 'evergreen')).toEqual({ owned: 0, total: 2 });
  });

  it('does not double-count two creatures of the same species', () => {
    const collection: Collection = {
      creatures: [makeCreature('v1', 'vampire', 'mythical'), makeCreature('v2', 'vampire', 'mythical')],
      activeChampionId: 'v1',
    };
    expect(seasonProgress(collection, 'mythical')).toEqual({ owned: 1, total: 6 });
  });
});
