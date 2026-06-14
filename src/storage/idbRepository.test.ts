import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { openDB } from 'idb';
import { createIdbRepository } from './idbRepository';
import { StorageError } from './errors';
import { defaultAppState, CURRENT_SCHEMA_VERSION } from './appState';

beforeEach(() => {
  // Fresh in-memory IndexedDB per test.
  globalThis.indexedDB = new IDBFactory();
});

describe('idbRepository', () => {
  it('returns null on a fresh database', async () => {
    const repo = createIdbRepository();
    expect(await repo.load()).toBeNull();
  });

  it('returns an equal state after save', async () => {
    const repo = createIdbRepository();
    const state = defaultAppState();
    state.profile.coins = 13;
    await repo.save(state);
    expect(await repo.load()).toEqual(state);
  });

  it('rejects when the stored record is a newer schema version', async () => {
    // Write a raw future-version record directly, bypassing save().
    const db = await openDB('questforge', 1, {
      upgrade(d) {
        if (!d.objectStoreNames.contains('state')) d.createObjectStore('state');
      },
    });
    await db.put('state', { ...defaultAppState(), schemaVersion: CURRENT_SCHEMA_VERSION + 1 }, 'state');
    db.close();

    const repo = createIdbRepository();
    await expect(repo.load()).rejects.toThrow(StorageError);
  });

  it('rejects when the stored record is structurally corrupt', async () => {
    // A record at the right version but with a malformed profile (e.g. hand-edited).
    const db = await openDB('questforge', 1, {
      upgrade(d) {
        if (!d.objectStoreNames.contains('state')) d.createObjectStore('state');
      },
    });
    await db.put('state', { ...defaultAppState(), profile: { name: 'x' } }, 'state');
    db.close();

    const repo = createIdbRepository();
    await expect(repo.load()).rejects.toThrow(StorageError);
  });
});
