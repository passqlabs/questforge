import { describe, it, expect } from 'vitest';
import { createMemoryRepository } from './memoryRepository';
import { defaultAppState } from './appState';

describe('memoryRepository', () => {
  it('returns null before anything is saved', async () => {
    const repo = createMemoryRepository();
    expect(await repo.load()).toBeNull();
  });

  it('returns an equal state after save', async () => {
    const repo = createMemoryRepository();
    const state = defaultAppState();
    state.profile.coins = 7;
    await repo.save(state);
    expect(await repo.load()).toEqual(state);
  });

  it('isolates stored state from later caller mutation', async () => {
    const repo = createMemoryRepository();
    const state = defaultAppState();
    await repo.save(state);
    state.profile.coins = 999;          // mutate the caller's copy after saving
    const loaded = await repo.load();
    expect(loaded?.profile.coins).toBe(0);
  });

  it('accepts an initial state', async () => {
    const state = defaultAppState();
    const repo = createMemoryRepository(state);
    expect(await repo.load()).toEqual(state);
  });
});
