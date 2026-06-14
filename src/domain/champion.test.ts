import { describe, it, expect } from 'vitest';
import { awardChampionXp, setActiveChampion } from './champion';
import type { Collection, Creature } from './types';
import { XP_PER_LEVEL, EVOLUTION_LEVELS } from './progression';

function creature(over: Partial<Creature> = {}): Creature {
  return {
    id: 'c1', species: 'vampire', season: 'mythical', name: 'Fang',
    xp: 0, level: 1, stage: 0, artKey: 'vampire/0', obtainedDate: '2026-06-06', ...over,
  };
}

function collection(over: Partial<Collection> = {}): Collection {
  const c = creature();
  return { creatures: [c], activeChampionId: c.id, ...over };
}

describe('awardChampionXp', () => {
  it('adds xp to the active champion and recomputes level', () => {
    const res = awardChampionXp(collection(), XP_PER_LEVEL);
    expect(res.champion?.xp).toBe(XP_PER_LEVEL);
    expect(res.champion?.level).toBe(2);
    expect(res.leveledUp).toBe(true);
    expect(res.evolved).toBe(false);
  });

  it('flags evolution and updates artKey when a milestone level is reached', () => {
    const start = collection({
      creatures: [creature({ xp: XP_PER_LEVEL * (EVOLUTION_LEVELS[0] - 1) - 1, level: EVOLUTION_LEVELS[0] - 1 })],
    });
    start.activeChampionId = start.creatures[0].id;
    const res = awardChampionXp(start, 1);
    expect(res.champion?.level).toBe(EVOLUTION_LEVELS[0]);
    expect(res.champion?.stage).toBe(1);
    expect(res.champion?.artKey).toBe('vampire/1');
    expect(res.evolved).toBe(true);
  });

  it('does not mutate the input collection', () => {
    const c = collection();
    const before = c.creatures[0].xp;
    awardChampionXp(c, 5);
    expect(c.creatures[0].xp).toBe(before);
  });

  it('is a no-op when there is no active champion', () => {
    const res = awardChampionXp({ creatures: [], activeChampionId: null }, 5);
    expect(res.leveledUp).toBe(false);
    expect(res.evolved).toBe(false);
    expect(res.champion).toBeNull();
  });
});

describe('setActiveChampion', () => {
  it('switches the active champion when the id is in the collection', () => {
    const a = creature({ id: 'a' });
    const b = creature({ id: 'b' });
    const next = setActiveChampion({ creatures: [a, b], activeChampionId: 'a' }, 'b');
    expect(next.activeChampionId).toBe('b');
  });

  it('ignores an id that is not in the collection', () => {
    const a = creature({ id: 'a' });
    const next = setActiveChampion({ creatures: [a], activeChampionId: 'a' }, 'ghost');
    expect(next.activeChampionId).toBe('a');
  });
});
