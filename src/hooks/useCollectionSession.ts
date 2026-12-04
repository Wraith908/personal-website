import { useState, useLayoutEffect, useRef, useCallback } from 'react';

import type { Card } from '../models/Card';

import { readSessionCollection, writeSessionCollection } from '../services/collectionStorage';

export function useCollectionSession() {
    const [initial] = useState(readSessionCollection);

    const [charType, setCharType] = useState(initial.collection.charType);

    const [charList, setCharList] = useState<Card[]>(initial.collection.cards);

    const [deletedCard, setDeletedCard] = useState<Card | null>(initial.collection.deletedCard);

    const nextId = useRef(initial.collection.nextId);

    const [storageAvailable, setStorageAvailable] = useState(initial.status !== 'unavailable');

    const restorationWarning =
        initial.status === 'invalid' ? 'The previous session could not be restored.' : '';

    const saveCollection = useCallback(() => {
        const saved = writeSessionCollection({
            charType,
            cards: charList,
            deletedCard,
            nextId: nextId.current
        });

        setStorageAvailable(saved);

        return saved;
    }, [charType, charList, deletedCard]);

    useLayoutEffect(() => {
        saveCollection();
    }, [saveCollection]);

    const storageWarning = !storageAvailable
        ? 'Session saving is unavailable. ' +
          'Copy any characters you wish to keep ' +
          'before refreshing or closing NPCinator.'
        : restorationWarning;

    return {
        charType,
        setCharType,
        charList,
        setCharList,
        deletedCard,
        setDeletedCard,
        nextId,
        storageAvailable,
        storageWarning,
        saveCollection
    };
}
