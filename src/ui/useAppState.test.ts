// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAppState } from './useAppState';
import { createMemoryRepository, defaultAppState } from '../storage';
import { SPECIES } from '../domain';

const starter = SPECIES.find((s) => s.species === 'sparkpup')!;

describe('useAppState', () => {
  it('boots into setup phase when the repository is empty', async () => {
    const repo = createMemoryRepository(null);
    const { result } = renderHook(() => useAppState(repo));
    await waitFor(() => expect(result.current.booted).toBe(true));
    expect(result.current.state.phase).toBe('setup');
  });

  it('hydrates from a saved snapshot', async () => {
    const saved = { ...defaultAppState(), profile: { ...defaultAppState().profile, name: 'Alex' } };
    const repo = createMemoryRepository(saved);
    const { result } = renderHook(() => useAppState(repo));
    await waitFor(() => expect(result.current.state.phase).toBe('ready'));
    expect(result.current.state.app.profile.name).toBe('Alex');
  });

  it('autosaves after setup so a fresh load returns the new state', async () => {
    const repo = createMemoryRepository(null);
    const { result } = renderHook(() => useAppState(repo));
    await waitFor(() => expect(result.current.booted).toBe(true));
    act(() => {
      result.current.dispatch({
        type: 'SETUP', playerName: 'Alex', starterSpecies: starter,
        creatureName: 'Sparky', creatureId: 'c1', today: '2026-06-07',
      });
    });
    await waitFor(async () => {
      const persisted = await repo.load();
      expect(persisted?.profile.name).toBe('Alex');
    });
  });
});
