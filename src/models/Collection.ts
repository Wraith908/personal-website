import type { Card } from './Card';

export interface Collection {
    charType: string;
    cards: Card[];
    deletedCard: Card | null;
    nextId: number;
}

export interface StoredCollection extends Collection {
    version: 1;
}

export function emptyCollection(): Collection {
    return {
        charType: 'Character',
        cards: [],
        deletedCard: null,
        nextId: 0
    };
}
