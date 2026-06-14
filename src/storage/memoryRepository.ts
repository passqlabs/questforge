import type { AppState } from './appState';
import type { Repository } from './repository';

/**
 * In-memory Repository for tests and ephemeral use. Holds one snapshot; no persistence.
 * Deep-clones on save and load so stored state is isolated from caller mutation,
 * matching IndexedDB's structured-clone semantics.
 */
export function createMemoryRepository(initial: AppState | null = null): Repository {
  let state: AppState | null = initial === null ? null : structuredClone(initial);
  return {
    async load() {
      return state === null ? null : structuredClone(state);
    },
    async save(next: AppState) {
      state = structuredClone(next);
    },
  };
}
