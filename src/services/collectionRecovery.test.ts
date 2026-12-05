// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { generateCharacter } from '../characterGenerator';
import { emptyCollection } from '../models/Collection';

import type { Collection } from '../models/Collection';

import type { CollectionReadResult } from './collectionStorage';

import { COLLECTION_KEY, writeSessionCollection } from './collectionStorage';

import type { BackupReadResult } from './collectionBackup';

import { BACKUP_KEY, writeLocalBackup } from './collectionBackup';

import { readCollectionRecovery, resolveCollection } from './collectionRecovery';

function exampleCollection(): Collection {
    return {
        charType: 'Villain',
        cards: [generateCharacter(2, 'Villain'), generateCharacter(0, 'Hero')],
        deletedCard: generateCharacter(1, 'Lackey'),
        nextId: 3
    };
}

function session(
    status: CollectionReadResult['status'],
    collection = emptyCollection()
): CollectionReadResult {
    return {
        status,
        collection
    };
}

function backup(collection: Collection): BackupReadResult {
    return {
        status: 'restored',
        backup: {
            savedAt: '2026-12-05T03:22:16.000Z',
            collection
        }
    };
}

const noBackup: BackupReadResult = {
    status: 'empty',
    backup: null
};

describe('Collection recovery policy', () => {
    beforeEach(() => {
        sessionStorage.clear();
        localStorage.clear();
    });

    afterEach(() => {
        sessionStorage.clear();
        localStorage.clear();
    });

    it('starts normally without stored collections', () => {
        const result = resolveCollection(session('empty'), noBackup);

        expect(result.status).toBe('normal');
        expect(result.collection).toEqual(emptyCollection());
        expect(result.sessionWritable).toBe(true);
        expect(result.backupWritable).toBe(true);
    });

    it('allows backup creation from an existing session', () => {
        const collection = exampleCollection();

        const result = resolveCollection(session('restored', collection), noBackup);

        expect(result.status).toBe('normal');
        expect(result.collection).toEqual(collection);
        expect(result.backupWritable).toBe(true);
    });

    it('continues normally when both snapshots match', () => {
        const collection = exampleCollection();

        const result = resolveCollection(session('restored', collection), backup(collection));

        expect(result.status).toBe('normal');
        expect(result.collection).toEqual(collection);
        expect(result.backupWritable).toBe(true);
    });

    it('automatically restores a missing session', () => {
        const collection = exampleCollection();

        const result = resolveCollection(session('empty'), backup(collection));

        expect(result.status).toBe('recovered');
        expect(result.collection).toEqual(collection);
        expect(result.sessionWritable).toBe(true);
        expect(result.backupWritable).toBe(true);
    });

    it('preserves pending Revivify during recovery', () => {
        const collection = {
            ...exampleCollection(),
            cards: []
        };

        const result = resolveCollection(session('empty'), backup(collection));

        expect(result.collection.cards).toHaveLength(0);
        expect(result.collection.deletedCard).toEqual(collection.deletedCard);
        expect(result.collection.nextId).toBe(3);
    });

    it('restores an intentionally empty collection', () => {
        const collection = {
            ...emptyCollection(),
            charType: 'Hero',
            nextId: 10
        };

        const result = resolveCollection(session('empty'), backup(collection));

        expect(result.collection).toEqual(collection);
        expect(result.backupWritable).toBe(true);
    });

    it('recovers without overwriting an invalid session', () => {
        const collection = exampleCollection();

        const result = resolveCollection(session('invalid'), backup(collection));

        expect(result.status).toBe('recovered');
        expect(result.collection).toEqual(collection);
        expect(result.sessionWritable).toBe(false);
        expect(result.backupWritable).toBe(true);
    });

    it('recovers when session storage is unavailable', () => {
        const collection = exampleCollection();

        const result = resolveCollection(session('unavailable'), backup(collection));

        expect(result.status).toBe('recovered');
        expect(result.collection).toEqual(collection);
        expect(result.sessionWritable).toBe(false);
        expect(result.backupWritable).toBe(true);
    });

    it('protects conflicting collections', () => {
        const collection = exampleCollection();

        const other = {
            ...collection,
            charType: 'Hero'
        };

        const result = resolveCollection(session('restored', collection), backup(other));

        expect(result.status).toBe('conflict');
        expect(result.collection).toEqual(collection);
        expect(result.backupWritable).toBe(false);
        expect(result.backup.backup?.collection).toEqual(other);
    });

    it('distinguishes a saved empty session from a missing session', () => {
        const result = resolveCollection(session('restored'), backup(exampleCollection()));

        expect(result.status).toBe('conflict');
        expect(result.collection.cards).toHaveLength(0);
        expect(result.backupWritable).toBe(false);
    });

    it('protects an invalid backup', () => {
        const collection = exampleCollection();
        const result = resolveCollection(session('restored', collection), {
            status: 'invalid',
            backup: null,
            raw: '{invalid'
        });

        expect(result.status).toBe('protected');
        expect(result.collection).toEqual(collection);
        expect(result.sessionWritable).toBe(true);
        expect(result.backupWritable).toBe(false);
    });

    it('continues with the session when backup storage is unavailable', () => {
        const collection = exampleCollection();

        const result = resolveCollection(session('restored', collection), {
            status: 'unavailable',
            backup: null
        });

        expect(result.status).toBe('unavailable');
        expect(result.collection).toEqual(collection);
        expect(result.backupWritable).toBe(false);
    });

    it('does not authorise a backup from an invalid session', () => {
        const result = resolveCollection(session('invalid'), noBackup);

        expect(result.status).toBe('protected');
        expect(result.sessionWritable).toBe(false);
        expect(result.backupWritable).toBe(false);
    });

    it('recovers after actual session storage removal', () => {
        const collection = exampleCollection();

        writeSessionCollection(collection);
        writeLocalBackup(collection);

        const original = localStorage.getItem(BACKUP_KEY);

        sessionStorage.removeItem(COLLECTION_KEY);

        const result = readCollectionRecovery();

        expect(result.status).toBe('recovered');
        expect(result.collection).toEqual(collection);

        expect(sessionStorage.getItem(COLLECTION_KEY)).toBeNull();

        expect(localStorage.getItem(BACKUP_KEY)).toBe(original);
    });

    it('leaves invalid raw session data untouched', () => {
        const collection = exampleCollection();

        sessionStorage.setItem(COLLECTION_KEY, '{invalid');

        writeLocalBackup(collection);

        const result = readCollectionRecovery();

        expect(result.status).toBe('recovered');
        expect(result.collection).toEqual(collection);

        expect(sessionStorage.getItem(COLLECTION_KEY)).toBe('{invalid');
    });

    it('does not modify conflicting stored snapshots', () => {
        const collection = exampleCollection();

        writeSessionCollection(collection);

        writeLocalBackup({
            ...collection,
            charType: 'Hero'
        });

        const originalSession = sessionStorage.getItem(COLLECTION_KEY);

        const originalBackup = localStorage.getItem(BACKUP_KEY);

        expect(readCollectionRecovery().status).toBe('conflict');

        expect(sessionStorage.getItem(COLLECTION_KEY)).toBe(originalSession);

        expect(localStorage.getItem(BACKUP_KEY)).toBe(originalBackup);
    });
});
