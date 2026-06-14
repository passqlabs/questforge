import { migrate } from './migrations';
import { StorageError } from './errors';
import type { AppState } from './appState';

/** Serialize state to pretty JSON for a downloadable backup file. */
export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

/**
 * Parse and validate a backup file's JSON back into AppState.
 * Runs through migrate(), so a backup from an older build is upgraded.
 * Throws StorageError on invalid JSON or a bad shape — never half-applies.
 */
export function importState(json: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (error) {
    throw new StorageError('Backup file is not valid JSON', { cause: error });
  }
  return migrate(parsed);
}
