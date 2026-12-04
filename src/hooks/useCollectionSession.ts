import { useState, useLayoutEffect, useRef, useCallback } from 'react';

import type { Card } from '../models/Card';

import { readSessionCollection, writeSessionCollection } from '../services/collectionStorage';

export function useCollectionSession() {
    const [initial] = useState(readSessionCollection);

    const [charType, setCharType] = useState(initial.collection.charType);

    const [charList, setCharList] = useState<Card[]>(initial.collection.cards);

    const [deletedCard, setDeletedCard] = useState<Card | null>(initial.collection.deletedCard);

    const nextId = useRef(initial.collection.nextId);

    const restorationBlocked = initial.status === 'invalid' || initial.status === 'unavailable';

    const [storageAvailable, setStorageAvailable] = useState(!restorationBlocked);

    const saveCollection = useCallback(() => {
        if (restorationBlocked) {
            return false;
        }

        const saved = writeSessionCollection({
            charType,
            cards: charList,
            deletedCard,
            nextId: nextId.current
        });

        setStorageAvailable(saved);

        return saved;
    }, [charType, charList, deletedCard, restorationBlocked]);

    useLayoutEffect(() => {
        saveCollection();
    }, [saveCollection]);

    let storageWarning = '';

    if (initial.status === 'invalid') {
        storageWarning =
            'The previous session could not be restored. ' +
            'Its stored data has been retained for recovery. ' +
            'New characters will not be saved in this session.';
    } else if (!storageAvailable) {
        storageWarning =
            'Session saving is unavailable. ' +
            'Copy any characters you wish to keep ' +
            'before refreshing or closing NPCinator.';
    }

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
