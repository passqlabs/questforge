import { openDB } from 'idb';
import type { IDBPDatabase } from 'idb';
import { migrate } from './migrations';
import { StorageError } from './errors';
import type { AppState } from './appState';
import type { Repository } from './repository';

const DB_NAME = 'questforge';
const STORE_NAME = 'state';
const RECORD_KEY = 'state';
const DB_VERSION = 1;

function open(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    },
  });
}

/**
 * Repository backed by IndexedDB. Persists the whole AppState as a single record.
 * load() runs the raw record through migrate(), so older saves are upgraded and
 * corrupt/newer records throw before reaching the app.
 */
export function createIdbRepository(): Repository {
  return {
    async load() {
      let raw: unknown;
      try {
        const db = await open();
        raw = await db.get(STORE_NAME, RECORD_KEY);
      } catch (error) {
        // Surface IndexedDB failures (blocked upgrade, private-mode, etc.) as StorageError.
        throw new StorageError('Failed to read state from IndexedDB', { cause: error });
      }
      if (raw === undefined) return null;
      return migrate(raw); // migrate() throws its own StorageError on corrupt/newer data
    },
    async save(state: AppState) {
      try {
        const db = await open();
        await db.put(STORE_NAME, state, RECORD_KEY);
      } catch (error) {
        // e.g. QuotaExceededError when the device is out of space.
        throw new StorageError('Failed to save state to IndexedDB', { cause: error });
      }
    },
  };
}
