import { describe, it, expect } from 'vitest';
import { defaultAppState, CURRENT_SCHEMA_VERSION } from './appState';

describe('defaultAppState', () => {
  it('produces a fresh-install snapshot at the current schema version', () => {
    const state = defaultAppState();
    expect(state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(state.profile.coins).toBe(0);
    expect(state.profile.level).toBe(1);
    expect(state.profile.totalQuestsCompleted).toBe(0);
    expect(state.streak.streak).toBe(0);
    expect(state.collection).toEqual({ creatures: [], activeChampionId: null });
    expect(state.currentSeasonId).toBe('mythical');
    expect(state.quests).toEqual([]);
  });

  it('returns a fresh object each call (no shared mutable state)', () => {
    const a = defaultAppState();
    const b = defaultAppState();
    expect(a).not.toBe(b);
    expect(a.quests).not.toBe(b.quests);
  });
});
