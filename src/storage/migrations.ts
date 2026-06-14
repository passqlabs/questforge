import { CURRENT_SCHEMA_VERSION } from './appState';
import type { AppState } from './appState';
import { StorageError } from './errors';
import { DEFAULT_SEASON_ID, EVOLUTION_LEVELS, XP_PER_LEVEL } from '../domain';
import type { Creature } from '../domain';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidProfile(value: unknown): boolean {
  if (!isObject(value)) return false;
  return (
    typeof value.name === 'string' &&
    typeof value.level === 'number' &&
    typeof value.coins === 'number' &&
    typeof value.totalQuestsCompleted === 'number'
  );
}

function isValidStreak(value: unknown): boolean {
  if (!isObject(value)) return false;
  return (
    typeof value.streak === 'number' &&
    (value.lastActiveDate === null || typeof value.lastActiveDate === 'string') &&
    typeof value.freezeAvailable === 'boolean' &&
    typeof value.daysSinceFreezeUsed === 'number'
  );
}

function isValidCollection(value: unknown): boolean {
  if (!isObject(value)) return false;
  if (!Array.isArray(value.creatures) || !value.creatures.every(isObject)) return false;
  return value.activeChampionId === null || typeof value.activeChampionId === 'string';
}

/** v1 had a single `buddy: Buddy | null`; v2 replaces it with a collection + currentSeasonId. */
function upgradeV1toV2(record: Record<string, unknown>): Record<string, unknown> {
  const buddy = record.buddy;
  let collection: { creatures: Creature[]; activeChampionId: string | null };

  if (isObject(buddy)) {
    const artKey = typeof buddy.artKey === 'string' ? buddy.artKey : 'unknown/0';
    // Clamp stage to a valid range before indexing into EVOLUTION_LEVELS.
    const stage = Math.min(
      Math.max(typeof buddy.stage === 'number' ? buddy.stage : 0, 0),
      EVOLUTION_LEVELS.length,
    );
    // Back-fill xp/level to the minimum consistent with this stage so that
    // xp/level/stage all agree. Without this, awardChampionXp would recompute
    // stage from xp=0 and silently devolve an already-evolved creature.
    const level = stage > 0 ? EVOLUTION_LEVELS[stage - 1] : 1;
    const xp = (level - 1) * XP_PER_LEVEL;
    // NOTE: `species` is derived from artKey and is intentionally catalogue-orphaned —
    // this is a legacy one-off buddy; it won't match hatchPool/milestonePicks grouping,
    // which is acceptable.
    const creature: Creature = {
      id: String(buddy.id ?? 'migrated-buddy'),
      species: artKey.split('/')[0],
      season: 'mythical',
      name: typeof buddy.name === 'string' ? buddy.name : '',
      xp,
      level,
      stage,
      artKey,
      obtainedDate: '1970-01-01',
    };
    collection = { creatures: [creature], activeChampionId: creature.id };
  } else {
    collection = { creatures: [], activeChampionId: null };
  }

  const next: Record<string, unknown> = { ...record, schemaVersion: 2, collection, currentSeasonId: DEFAULT_SEASON_ID };
  delete next.buddy;
  return next;
}

/**
 * Upgrade a raw persisted record to the current AppState shape. The single chokepoint
 * for both load() and importState(). Throws StorageError if unusable or written by a newer build.
 */
export function migrate(raw: unknown): AppState {
  if (raw === null || typeof raw !== 'object') {
    throw new StorageError('Stored state is missing or not an object');
  }

  let record = raw as Record<string, unknown>;
  const version = record.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    throw new StorageError(`Stored state has an invalid schemaVersion: ${String(version)}`);
  }
  if (version > CURRENT_SCHEMA_VERSION) {
    throw new StorageError(
      `Stored state is version ${version}, newer than this app supports (${CURRENT_SCHEMA_VERSION})`,
    );
  }

  // Step migrations run in version order as the shape evolves.
  if (version < 2) record = upgradeV1toV2(record);

  if (
    !isValidProfile(record.profile) ||
    !isValidStreak(record.streak) ||
    !isValidCollection(record.collection) ||
    typeof record.currentSeasonId !== 'string' ||
    !Array.isArray(record.quests) ||
    !record.quests.every(isObject)
  ) {
    throw new StorageError('Stored state is missing or has malformed required fields');
  }

  return record as unknown as AppState;
}
