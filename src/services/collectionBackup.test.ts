// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { generateCharacter } from '../characterGenerator';

import { emptyCollection } from '../models/Collection';

import {
    COLLECTION_KEY,
    encodeCollection,
    readSessionCollection,
    writeSessionCollection
} from './collectionStorage';

import {
    BACKUP_KEY,
    decodeBackup,
    readBackup,
    readLocalBackup,
    writeBackup,
    writeLocalBackup
} from './collectionBackup';

function exampleCollection() {
    return {
        charType: 'Villain',
        cards: [generateCharacter(2, 'Villain'), generateCharacter(0, 'Hero')],
        deletedCard: generateCharacter(1, 'Lackey'),
        nextId: 3
    };
}

describe('Durable collection backup', () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.useRealTimers();
        localStorage.clear();
        sessionStorage.clear();
    });

    it('reports when no backup exists', () => {
        expect(readLocalBackup()).toEqual({
            status: 'empty',
            backup: null
        });
    });

    it('round trips the complete collection', () => {
        const collection = exampleCollection();

        expect(writeLocalBackup(collection)).toBe('saved');

        const result = readLocalBackup();

        expect(result.status).toBe('restored');

        expect(result.backup?.collection).toEqual(collection);
    });

    it('records the last saved timestamp', () => {
        vi.useFakeTimers();

        vi.setSystemTime(new Date('2026-12-05T01:50:25.428Z'));

        expect(writeLocalBackup(exampleCollection())).toBe('saved');

        expect(readLocalBackup().backup?.savedAt).toBe('2026-12-05T01:50:25.428Z');
    });

    it('retains a backup after session storage is lost', () => {
        const collection = exampleCollection();

        expect(writeSessionCollection(collection)).toBe(true);

        expect(writeLocalBackup(collection)).toBe('saved');

        sessionStorage.clear();

        expect(readSessionCollection().status).toBe('empty');

        expect(readLocalBackup().backup?.collection).toEqual(collection);
    });

    it('does not modify the active session snapshot', () => {
        const collection = exampleCollection();

        writeSessionCollection(collection);

        const before = sessionStorage.getItem(COLLECTION_KEY);

        expect(writeLocalBackup(exampleCollection())).toBe('saved');

        expect(sessionStorage.getItem(COLLECTION_KEY)).toBe(before);
    });

    it('protects an existing backup by default', () => {
        writeLocalBackup(exampleCollection());

        const before = localStorage.getItem(BACKUP_KEY);

        expect(writeLocalBackup(exampleCollection())).toBe('protected');

        expect(localStorage.getItem(BACKUP_KEY)).toBe(before);
    });

    it('allows an explicitly authorised replacement', () => {
        writeLocalBackup(exampleCollection());

        const replacement = exampleCollection();

        expect(
            writeLocalBackup(replacement, {
                replaceExisting: true
            })
        ).toBe('saved');

        expect(readLocalBackup().backup?.collection).toEqual(replacement);
    });

    it('updates the timestamp on authorised replacement', () => {
        vi.useFakeTimers();

        vi.setSystemTime(new Date('2026-12-05T01:00:00.000Z'));

        const collection = exampleCollection();

        writeLocalBackup(collection);

        vi.setSystemTime(new Date('2026-12-05T02:00:00.000Z'));

        expect(
            writeLocalBackup(collection, {
                replaceExisting: true
            })
        ).toBe('saved');

        expect(readLocalBackup().backup?.savedAt).toBe('2026-12-05T02:00:00.000Z');
    });

    it('does not create an accidental empty backup', () => {
        expect(writeLocalBackup(emptyCollection())).toBe('protected');

        expect(localStorage.getItem(BACKUP_KEY)).toBeNull();
    });

    it('protects a backup from an empty session', () => {
        writeLocalBackup(exampleCollection());

        const before = localStorage.getItem(BACKUP_KEY);

        expect(
            writeLocalBackup(emptyCollection(), {
                replaceExisting: true
            })
        ).toBe('protected');

        expect(localStorage.getItem(BACKUP_KEY)).toBe(before);
    });

    it('allows an intentionally emptied collection', () => {
        writeLocalBackup(exampleCollection());

        const collection = emptyCollection();

        expect(
            writeLocalBackup(collection, {
                replaceExisting: true,
                allowEmpty: true
            })
        ).toBe('saved');

        expect(readLocalBackup().backup?.collection).toEqual(collection);
    });

    it('preserves a collection containing only a recoverable NPC', () => {
        const collection = {
            ...exampleCollection(),
            cards: []
        };

        expect(writeLocalBackup(collection)).toBe('saved');

        expect(readLocalBackup().backup?.collection).toEqual(collection);
    });

    it('rejects invalid incoming collections', () => {
        const collection = {
            ...exampleCollection(),
            nextId: 0
        };

        expect(writeLocalBackup(collection)).toBe('invalid');

        expect(localStorage.getItem(BACKUP_KEY)).toBeNull();
    });

    it('retains the previous backup when incoming data is invalid', () => {
        writeLocalBackup(exampleCollection());

        const before = localStorage.getItem(BACKUP_KEY);

        const collection = {
            ...exampleCollection(),
            charType: 'Invalid'
        };

        expect(
            writeLocalBackup(collection, {
                replaceExisting: true
            })
        ).toBe('invalid');

        expect(localStorage.getItem(BACKUP_KEY)).toBe(before);
    });

    it('rejects malformed backup JSON', () => {
        expect(decodeBackup('{invalid')).toBeNull();
    });

    it('rejects unsupported backup versions', () => {
        const raw = JSON.stringify({
            version: 99,
            savedAt: new Date().toISOString(),
            collection: JSON.parse(encodeCollection(exampleCollection()))
        });

        expect(decodeBackup(raw)).toBeNull();
    });

    it('rejects invalid backup timestamps', () => {
        const raw = JSON.stringify({
            version: 1,
            savedAt: 'invalid-date',
            collection: JSON.parse(encodeCollection(exampleCollection()))
        });

        expect(decodeBackup(raw)).toBeNull();
    });

    it('rejects invalid nested collections', () => {
        const raw = JSON.stringify({
            version: 1,
            savedAt: new Date().toISOString(),
            collection: {
                version: 99
            }
        });

        expect(decodeBackup(raw)).toBeNull();
    });

    it('reports an invalid existing backup', () => {
        localStorage.setItem(BACKUP_KEY, '{invalid');
        expect(readLocalBackup()).toEqual({
            status: 'invalid',
            backup: null,
            raw: '{invalid'
        });
    });

    it('protects malformed backups from replacement', () => {
        const original = '{invalid';

        localStorage.setItem(BACKUP_KEY, original);

        expect(
            writeLocalBackup(exampleCollection(), {
                replaceExisting: true,
                allowEmpty: true
            })
        ).toBe('protected');

        expect(localStorage.getItem(BACKUP_KEY)).toBe(original);
    });

    it('protects unsupported backup versions from replacement', () => {
        const original = JSON.stringify({
            version: 99,
            savedAt: new Date().toISOString(),
            collection: {}
        });

        localStorage.setItem(BACKUP_KEY, original);

        expect(
            writeLocalBackup(exampleCollection(), {
                replaceExisting: true
            })
        ).toBe('protected');

        expect(localStorage.getItem(BACKUP_KEY)).toBe(original);
    });

    it('handles storage read failures', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        expect(readBackup(localStorage)).toEqual({
            status: 'unavailable',
            backup: null
        });
    });

    it('does not write when existing storage cannot be read', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        const setItem = vi.spyOn(Storage.prototype, 'setItem');

        expect(
            writeBackup(localStorage, exampleCollection(), {
                replaceExisting: true
            })
        ).toBe('unavailable');

        expect(setItem).not.toHaveBeenCalled();
    });

    it('handles write failures without losing the old backup', () => {
        writeLocalBackup(exampleCollection());

        const before = localStorage.getItem(BACKUP_KEY);

        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage quota exceeded');
        });

        expect(
            writeLocalBackup(exampleCollection(), {
                replaceExisting: true
            })
        ).toBe('unavailable');

        expect(localStorage.getItem(BACKUP_KEY)).toBe(before);
    });

    it('handles an inaccessible localStorage property', () => {
        vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        expect(readLocalBackup()).toEqual({
            status: 'unavailable',
            backup: null
        });

        expect(writeLocalBackup(exampleCollection())).toBe('unavailable');
    });
    it('creates a backup when none is expected', () => {
        expect(
            writeLocalBackup(exampleCollection(), {
                expectedBackup: null
            })
        ).toBe('saved');
    });

    it('protects a backup created by another tab', () => {
        writeLocalBackup(exampleCollection());

        const before = localStorage.getItem(BACKUP_KEY);

        expect(
            writeLocalBackup(exampleCollection(), {
                replaceExisting: true,
                expectedBackup: null
            })
        ).toBe('protected');

        expect(localStorage.getItem(BACKUP_KEY)).toBe(before);
    });

    it('replaces a matching expected backup', () => {
        writeLocalBackup(exampleCollection());

        const expected = readLocalBackup().backup;

        const replacement = exampleCollection();

        expect(
            writeLocalBackup(replacement, {
                replaceExisting: true,
                expectedBackup: expected
            })
        ).toBe('saved');

        expect(readLocalBackup().backup?.collection).toEqual(replacement);
    });

    it('protects a backup changed by another tab', () => {
        const original = exampleCollection();

        writeLocalBackup(original);

        const expected = readLocalBackup().backup;

        const replacement = {
            ...original,
            charType: 'Hero'
        };

        writeLocalBackup(replacement, {
            replaceExisting: true
        });

        const before = localStorage.getItem(BACKUP_KEY);

        expect(
            writeLocalBackup(original, {
                replaceExisting: true,
                expectedBackup: expected
            })
        ).toBe('protected');

        expect(localStorage.getItem(BACKUP_KEY)).toBe(before);
    });

    it('does not recreate a backup removed independently', () => {
        writeLocalBackup(exampleCollection());

        const expected = readLocalBackup().backup;

        localStorage.removeItem(BACKUP_KEY);

        expect(
            writeLocalBackup(exampleCollection(), {
                replaceExisting: true,
                expectedBackup: expected
            })
        ).toBe('protected');

        expect(localStorage.getItem(BACKUP_KEY)).toBeNull();
    });
});
