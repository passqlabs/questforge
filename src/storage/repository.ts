import type { AppState } from './appState';

/**
 * The single persistence seam. Everything above the storage layer depends only on
 * this interface — swap implementations (IndexedDB now, sync later) without changing callers.
 */
export interface Repository {
  load(): Promise<AppState | null>;   // null = fresh install, no saved state
  save(state: AppState): Promise<void>;
}
