import { describe, it, expect } from 'vitest';
import { migrate } from './migrations';
import { StorageError } from './errors';
import { defaultAppState, CURRENT_SCHEMA_VERSION } from './appState';
import { stageForLevel, levelForXp } from '../domain';

const validStreak = { streak: 0, lastActiveDate: null, freezeAvailable: true, daysSinceFreezeUsed: 5 };
const validProfile = { name: '', level: 1, coins: 0, totalQuestsCompleted: 0 };

describe('migrate', () => {
  it('passes a valid current-version record through unchanged', () => {
    const state = defaultAppState();
    expect(migrate(state)).toEqual(state);
  });

  it('throws on a record with no schemaVersion', () => {
    expect(() =>
      migrate({ profile: {}, streak: validStreak, collection: { creatures: [], activeChampionId: null }, currentSeasonId: 'mythical', quests: [] }),
    ).toThrow(StorageError);
  });

  it('throws on a non-object record', () => {
    expect(() => migrate(null)).toThrow(StorageError);
    expect(() => migrate('nope')).toThrow(StorageError);
  });

  it('throws on a version newer than this app supports', () => {
    const future = { ...defaultAppState(), schemaVersion: CURRENT_SCHEMA_VERSION + 1 };
    expect(() => migrate(future)).toThrow(StorageError);
  });

  it('throws when required top-level fields are missing', () => {
    expect(() => migrate({ schemaVersion: CURRENT_SCHEMA_VERSION }))
      .toThrow(StorageError);
  });

  it('throws when profile is present but malformed', () => {
    const bad = { ...defaultAppState(), profile: { name: 'x' } };
    expect(() => migrate(bad)).toThrow(StorageError);
  });

  it('throws when streak is present but malformed', () => {
    const bad = { ...defaultAppState(), streak: { streak: 1 } };
    expect(() => migrate(bad)).toThrow(StorageError);
  });
});

describe('migrate validation (v2)', () => {
  it('rejects malformed required fields', () => {
    expect(() =>
      migrate({ schemaVersion: 2, profile: {}, streak: validStreak, collection: { creatures: [], activeChampionId: null }, currentSeasonId: 'mythical', quests: [] }),
    ).toThrow();
  });

  it('accepts a well-formed v2 record unchanged', () => {
    const ok = {
      schemaVersion: 2, profile: validProfile, streak: validStreak,
      collection: { creatures: [], activeChampionId: null }, currentSeasonId: 'mythical', quests: [],
    };
    const out = migrate(ok);
    expect(out.collection.activeChampionId).toBeNull();
    expect(out.currentSeasonId).toBe('mythical');
  });
});

describe('v1 -> v2 upgrade', () => {
  it('wraps a v1 buddy into a one-creature collection as the active champion', () => {
    const v1 = {
      schemaVersion: 1, profile: validProfile, streak: validStreak, quests: [],
      buddy: { id: 'b1', name: 'Sparkfang', stage: 2, artKey: 'sparkfang/2', progress: 7 },
    };
    const out = migrate(v1);
    expect(out.schemaVersion).toBe(2);
    expect(out.collection.creatures).toHaveLength(1);
    expect(out.collection.activeChampionId).toBe('b1');
    expect(out.collection.creatures[0]).toMatchObject({ id: 'b1', name: 'Sparkfang', stage: 2, artKey: 'sparkfang/2', species: 'sparkfang' });
    expect(out.currentSeasonId).toBe('mythical');
    expect((out as unknown as Record<string, unknown>).buddy).toBeUndefined();
  });

  it('upgrades a v1 save with no buddy into an empty collection', () => {
    const v1 = { schemaVersion: 1, profile: validProfile, streak: validStreak, quests: [], buddy: null };
    const out = migrate(v1);
    expect(out.schemaVersion).toBe(2);
    expect(out.collection.creatures).toHaveLength(0);
    expect(out.collection.activeChampionId).toBeNull();
  });

  it('keeps the migrated creature on a consistent xp/level/stage (no devolve on next quest)', () => {
    const v1 = {
      schemaVersion: 1, profile: validProfile, streak: validStreak, quests: [],
      buddy: { id: 'b1', name: 'Sparkfang', stage: 2, artKey: 'sparkfang/2', progress: 7 },
    };
    const out = migrate(v1);
    const c = out.collection.creatures[0];
    expect(c.stage).toBe(2);
    // invariant: stage derived from its own xp matches the stored stage
    expect(stageForLevel(levelForXp(c.xp))).toBe(c.stage);
  });
});
