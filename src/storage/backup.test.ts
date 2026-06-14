import { describe, it, expect } from 'vitest';
import { exportState, importState } from './backup';
import { StorageError } from './errors';
import { defaultAppState } from './appState';

describe('backup round-trip', () => {
  it('export then import returns an equal state', () => {
    const state = defaultAppState();
    state.profile.coins = 42;
    const restored = importState(exportState(state));
    expect(restored).toEqual(state);
  });

  it('exports human-readable (indented) JSON', () => {
    const json = exportState(defaultAppState());
    expect(json).toContain('\n');
    expect(json).toContain('  ');
  });

  it('throws on malformed JSON', () => {
    expect(() => importState('{ not json')).toThrow(StorageError);
  });

  it('throws on JSON missing required keys', () => {
    expect(() => importState(JSON.stringify({ schemaVersion: 1 }))).toThrow(StorageError);
  });
});
