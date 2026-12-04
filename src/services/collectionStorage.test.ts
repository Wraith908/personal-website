// @vitest-environment jsdom

import { describe, it, expect, beforeEach, vi } from 'vitest';

import { generateCharacter } from '../characterGenerator';
import { emptyCollection } from '../models/Collection';

import {
    COLLECTION_KEY,
    decodeCollection,
    encodeCollection,
    readCollection,
    writeCollection
} from './collectionStorage';

describe('Collection storage', () => {
    beforeEach(() => {
        sessionStorage.clear();
    });

    function exampleCollection() {
        return {
            charType: 'Villain',
            cards: [generateCharacter(2, 'Villain'), generateCharacter(0, 'Hero')],
            deletedCard: generateCharacter(1, 'Lackey'),
            nextId: 3
        };
    }

    it('returns an empty collection when no session exists', () => {
        expect(readCollection(sessionStorage)).toEqual({
            collection: emptyCollection(),
            status: 'empty'
        });
    });

    it('round trips a complete collection', () => {
        const collection = exampleCollection();

        expect(decodeCollection(encodeCollection(collection))).toEqual(collection);
    });

    it('preserves the collection and recoverable NPC', () => {
        const collection = exampleCollection();

        expect(writeCollection(sessionStorage, collection)).toBe(true);

        expect(readCollection(sessionStorage)).toEqual({
            collection,
            status: 'restored'
        });
    });

    it('rejects malformed JSON', () => {
        expect(decodeCollection('{invalid')).toBeNull();
    });

    it('rejects unsupported storage versions', () => {
        const stored = {
            ...exampleCollection(),
            version: 99
        };

        expect(decodeCollection(JSON.stringify(stored))).toBeNull();
    });

    it('rejects unsupported character types', () => {
        const collection = {
            ...exampleCollection(),
            charType: 'Invalid'
        };

        expect(decodeCollection(encodeCollection(collection))).toBeNull();
    });

    it('rejects invalid nested character data', () => {
        const collection = exampleCollection();

        const stored = {
            ...collection,
            version: 1,
            cards: [
                {
                    ...collection.cards[0],
                    goal: {
                        text: 'A goal',
                        references: [null]
                    }
                }
            ]
        };

        expect(decodeCollection(JSON.stringify(stored))).toBeNull();
    });

    it('rejects duplicate active identifiers', () => {
        const collection = exampleCollection();

        collection.cards.push(collection.cards[0]);

        expect(decodeCollection(encodeCollection(collection))).toBeNull();
    });

    it('rejects duplicate recovery identifiers', () => {
        const collection = exampleCollection();

        collection.deletedCard = collection.cards[0];

        expect(decodeCollection(encodeCollection(collection))).toBeNull();
    });

    it('rejects an unsafe next identifier', () => {
        const collection = {
            ...exampleCollection(),
            nextId: 2
        };

        expect(decodeCollection(encodeCollection(collection))).toBeNull();
    });

    it('handles invalid stored collections safely', () => {
        sessionStorage.setItem(COLLECTION_KEY, 'invalid JSON');

        expect(readCollection(sessionStorage)).toEqual({
            collection: emptyCollection(),
            status: 'invalid'
        });
    });

    it('handles storage read failures', () => {
        const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        try {
            expect(readCollection(sessionStorage)).toEqual({
                collection: emptyCollection(),
                status: 'unavailable'
            });
        } finally {
            spy.mockRestore();
        }
    });

    it('handles storage write failures', () => {
        const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage quota exceeded');
        });

        try {
            expect(writeCollection(sessionStorage, exampleCollection())).toBe(false);
        } finally {
            spy.mockRestore();
        }
    });
});
