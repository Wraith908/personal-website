
import type {
    DataEntry,
    PatronEntry
} from './DataEntry';
import { patronPrefix } from '../patronSelection';

export interface Card {
    id: number;
    charType: string;
    firstName: string;
    lastName: string;
    genderPres: string;
    race: DataEntry;
    charClass: DataEntry;
    background: DataEntry;
    challenge: DataEntry;
    goal: DataEntry;
    patron: PatronEntry;
}

export type RerollField =
    | 'firstName'
    | 'lastName'
    | 'genderPres'
    | 'race'
    | 'charClass'
    | 'background'
    | 'challenge'
    | 'goal'
    | 'patron';

export function cardReferences(card: Card): string {
    const entries = [
        card.race,
        card.charClass,
        card.background,
        card.goal,
        card.challenge,
        card.patron
    ];

    const references = entries.flatMap(entry =>
        (entry.references ?? []).map(reference =>
            reference.text ??
            [reference.book, reference.pages]
                .filter(Boolean)
                .join(' ')
        )
    );

    return [...new Set(
        references.map(text => text.trim()).filter(Boolean)
    )].join(' ');
}

export function cardToText(card: Card): string {
    const clean = (value: string) =>
        value.trim().replace(/\s+/g, ' ');

    const sentence = (value: string) =>
        /[.!?]$/.test(value) ? value : `${value}.`;

    const name =
        `${clean(card.firstName)} ${clean(card.lastName)}`;

    const identity = sentence(
        `${clean(card.genderPres)} ` +
        `${clean(card.race.text)} and ` +
        `${clean(card.charClass.text)}`
    );

    const narrative = [
        sentence(`They were ${clean(card.background.text)}`),
        sentence(`They are ${clean(card.goal.text)}`),
        sentence(`They ${clean(card.challenge.text)}`),
        sentence(
            patronPrefix(card.patron, card.charClass.text) +
            clean(card.patron.text)
        )
    ].join(' ');

    const references = cardReferences(card);

    return [
        `${name} — ${card.charType}`,
        identity,
        narrative,
        references ? `References: ${references}` : ''
    ].filter(Boolean).join('\n\n');
}