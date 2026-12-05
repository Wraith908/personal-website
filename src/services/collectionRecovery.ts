import type { Collection } from '../models/Collection';

import { encodeCollection, readSessionCollection } from './collectionStorage';

import type { CollectionReadResult } from './collectionStorage';

import { readLocalBackup } from './collectionBackup';

import type { BackupReadResult } from './collectionBackup';

export type RecoveryStatus = 'normal' | 'recovered' | 'conflict' | 'protected' | 'unavailable';

export interface CollectionRecovery {
    collection: Collection;
    status: RecoveryStatus;
    session: CollectionReadResult;
    backup: BackupReadResult;
    sessionWritable: boolean;
    backupWritable: boolean;
}

export function collectionsMatch(first: Collection, second: Collection): boolean {
    return encodeCollection(first) === encodeCollection(second);
}

export function resolveCollection(
    session: CollectionReadResult,
    backup: BackupReadResult
): CollectionRecovery {
    const sessionWritable = session.status === 'restored' || session.status === 'empty';

    const initial: CollectionRecovery = {
        collection: session.collection,
        status: 'normal',
        session,
        backup,
        sessionWritable,
        backupWritable: false
    };

    if (backup.status === 'invalid') {
        return {
            ...initial,
            status: 'protected'
        };
    }

    if (backup.status === 'unavailable') {
        return {
            ...initial,
            status: 'unavailable'
        };
    }

    if (backup.status === 'empty') {
        return {
            ...initial,
            status: sessionWritable ? 'normal' : 'protected',
            backupWritable: sessionWritable
        };
    }

    if (session.status === 'restored') {
        if (collectionsMatch(session.collection, backup.backup.collection)) {
            return {
                ...initial,
                backupWritable: true
            };
        }

        return {
            ...initial,
            status: 'conflict'
        };
    }

    if (session.status === 'empty') {
        return {
            ...initial,
            collection: backup.backup.collection,
            status: 'recovered',
            backupWritable: true
        };
    }

    return {
        ...initial,
        collection: backup.backup.collection,
        status: 'recovered',
        sessionWritable: false,
        backupWritable: true
    };
}

export function readCollectionRecovery(): CollectionRecovery {
    return resolveCollection(readSessionCollection(), readLocalBackup());
}
