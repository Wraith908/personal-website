import type { Collection } from '../models/Collection';

import { decodeCollection, encodeCollection } from './collectionStorage';

export const BACKUP_KEY = 'npcinator.collection.backup';

export interface CollectionBackup {
    savedAt: string;
    collection: Collection;
}
export type BackupReadResult =
    | {
          status: 'restored';
          backup: CollectionBackup;
      }
    | {
          status: 'empty';
          backup: null;
      }
    | {
          status: 'invalid';
          backup: null;
          raw: string;
      }
    | {
          status: 'unavailable';
          backup: null;
      };

export type BackupWriteResult = 'saved' | 'protected' | 'invalid' | 'unavailable';

export interface BackupWriteOptions {
    replaceExisting?: boolean;
    allowEmpty?: boolean;
    expectedBackup?: CollectionBackup | null;
    expectedInvalidRaw?: string;
    onSaved?: (backup: CollectionBackup) => void;
}

interface StoredBackup {
    version: 1;
    savedAt: string;
    collection: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTimestamp(value: unknown): value is string {
    if (typeof value !== 'string') {
        return false;
    }

    const date = new Date(value);

    return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

export function decodeBackup(raw: string): CollectionBackup | null {
    try {
        const value: unknown = JSON.parse(raw);

        if (
            !isRecord(value) ||
            value.version !== 1 ||
            !isTimestamp(value.savedAt) ||
            !isRecord(value.collection)
        ) {
            return null;
        }

        const collection = decodeCollection(JSON.stringify(value.collection));

        if (!collection) {
            return null;
        }

        return {
            savedAt: value.savedAt,
            collection
        };
    } catch {
        return null;
    }
}

export function readBackup(storage: Storage): BackupReadResult {
    try {
        const raw = storage.getItem(BACKUP_KEY);

        if (raw === null) {
            return {
                status: 'empty',
                backup: null
            };
        }

        const backup = decodeBackup(raw);

        if (!backup) {
            return {
                status: 'invalid',
                backup: null,
                raw
            };
        }

        return {
            status: 'restored',
            backup
        };
    } catch {
        return {
            status: 'unavailable',
            backup: null
        };
    }
}

export function backupsMatch(first: CollectionBackup, second: CollectionBackup): boolean {
    return (
        first.savedAt === second.savedAt &&
        encodeCollection(first.collection) === encodeCollection(second.collection)
    );
}

export function writeBackup(
    storage: Storage,
    collection: Collection,
    options: BackupWriteOptions = {}
): BackupWriteResult {
    try {
        const encoded = encodeCollection(collection);

        const validated = decodeCollection(encoded);

        if (!validated) {
            return 'invalid';
        }

        const hasCharacters = validated.cards.length > 0 || validated.deletedCard !== null;

        if (!hasCharacters && !options.allowEmpty) {
            return 'protected';
        }
        const existing = readBackup(storage);

        if (existing.status === 'unavailable') {
            return 'unavailable';
        }

        if (options.expectedInvalidRaw !== undefined) {
            if (
                existing.status !== 'invalid' ||
                existing.raw !== options.expectedInvalidRaw ||
                !options.replaceExisting
            ) {
                return 'protected';
            }
        } else {
            if (existing.status === 'invalid') {
                return 'protected';
            }

            if (options.expectedBackup === null) {
                if (existing.status !== 'empty') {
                    return 'protected';
                }
            } else if (options.expectedBackup !== undefined) {
                if (
                    existing.status !== 'restored' ||
                    !backupsMatch(existing.backup, options.expectedBackup)
                ) {
                    return 'protected';
                }
            }

            if (existing.status === 'restored' && !options.replaceExisting) {
                return 'protected';
            }
        }
        const stored: StoredBackup = {
            version: 1,
            savedAt: new Date().toISOString(),
            collection: JSON.parse(encoded)
        };

        storage.setItem(BACKUP_KEY, JSON.stringify(stored));

        options.onSaved?.({
            savedAt: stored.savedAt,
            collection: validated
        });

        return 'saved';
    } catch {
        return 'unavailable';
    }
}

export function readLocalBackup(): BackupReadResult {
    try {
        return readBackup(window.localStorage);
    } catch {
        return {
            status: 'unavailable',
            backup: null
        };
    }
}

export function writeLocalBackup(
    collection: Collection,
    options: BackupWriteOptions = {}
): BackupWriteResult {
    try {
        return writeBackup(window.localStorage, collection, options);
    } catch {
        return 'unavailable';
    }
}
