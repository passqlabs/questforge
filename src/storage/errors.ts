/** Thrown for any storage-layer failure: corrupt data, bad import, unknown schema version. */
export class StorageError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'StorageError';
  }
}
