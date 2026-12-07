import type { Card, RerollField } from './models/Card';

import type { DataEntry, PatronEntry } from './models/DataEntry';

import dataSurname from './data/surnames.json';
import dataRace from './data/race.json';
import dataClass from './data/class.json';
import dataBackground from './data/background.json';
import dataChallenge from './data/challenge.json';
import dataGoal from './data/goal.json';
import dataSyllables from './data/syllables.json';
import dataPatron from './data/patron.json';
import { pickPatron } from './patronSelection';
import { weightedPick, entryWeight } from './weightedPick';

type ConsonantPosition = 'initial' | 'internal' | 'final';

type WeightedFragment = readonly [string, number];

const vowels: WeightedFragment[] = Object.entries(dataSyllables.Vowels);

const fragmentCounts: WeightedFragment[] = Object.entries(dataSyllables['Fragment-count']);

function consonantsFor(position: ConsonantPosition): WeightedFragment[] {
    return Object.entries(dataSyllables.Consonants)
        .map(([fragment, weights]): WeightedFragment => [fragment, weights[position]])
        .filter(([, weight]) => weight > 0);
}

const initialConsonants = consonantsFor('initial');
const internalConsonants = consonantsFor('internal');
const finalConsonants = consonantsFor('final');

const surnames = dataSurname['Surnames'];

const races = dataRace['Race'] as DataEntry[];
const classes = dataClass['Class'] as DataEntry[];
const backgrounds = dataBackground['Background'] as DataEntry[];
const challenges = dataChallenge['Challenge'] as DataEntry[];
const goals = dataGoal['Goal'] as DataEntry[];
const patrons = dataPatron['Patron'] as PatronEntry[];

const genders = ['A masculine', 'A feminine', 'An androgynous'];

export const characterTypes = ['Character', 'Villain', 'Lackey', 'Hero', 'Sidekick'] as const;

function randomEntry<T>(entries: readonly T[], random: () => number = Math.random): T {
    if (!entries.length) {
        throw new Error('No entries available');
    }

    return entries[Math.floor(random() * entries.length)];
}

function differentValue<T>(entries: readonly T[], current: T, random: () => number): T {
    const alternatives = entries.filter(entry => entry !== current);

    return alternatives.length ? randomEntry(alternatives, random) : current;
}

function differentEntry<T extends DataEntry>(
    entries: readonly T[],
    current: T,
    random: () => number
): T {
    const alternatives = entries.filter(entry => entry.text !== current.text);

    return alternatives.length ? randomEntry(alternatives, random) : current;
}

function differentWeightedEntry<T extends DataEntry>(
    entries: readonly T[],
    current: T,
    charType: string,
    random: () => number
): T {
    const alternatives = entries.filter(
        entry => entry.text !== current.text && entryWeight(entry, charType) > 0
    );

    return alternatives.length ? weightedPick(alternatives, charType, random) : current;
}

function weightedFragment(entries: readonly WeightedFragment[], random: () => number): string {
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0);

    if (!Number.isFinite(total) || total <= 0) {
        throw new Error('No weighted fragments available');
    }

    let selection = random() * total;

    for (const [fragment, weight] of entries) {
        selection -= weight;

        if (selection < 0) {
            return fragment;
        }
    }

    return entries[entries.length - 1][0];
}

function titleCaseWord(word: string): string {
    if (!word) return word;

    return word[0].toUpperCase() + word.slice(1).toLowerCase();
}

export function genFirstName(random: () => number = Math.random): string {
    let firstName = '';
    let vowelNext = random() >= 0.5;

    const fragmentCount = Number(weightedFragment(fragmentCounts, random));

    for (let i = 0; i < fragmentCount; i++) {
        if (vowelNext) {
            firstName += weightedFragment(vowels, random);
        } else if (i === 0) {
            firstName += weightedFragment(initialConsonants, random);
        } else if (i === fragmentCount - 1) {
            firstName += weightedFragment(finalConsonants, random);
        } else {
            firstName += weightedFragment(internalConsonants, random);
        }

        vowelNext = !vowelNext;
    }

    return titleCaseWord(firstName);
}

function differentFirstName(current: string, random: () => number): string {
    for (let attempt = 0; attempt < 20; attempt++) {
        const candidate = genFirstName(random);

        if (candidate && candidate !== current) {
            return candidate;
        }
    }

    return current;
}

export function generateCharacter(
    id: number,
    charType: string,
    random: () => number = Math.random
): Card {
    const charClass = randomEntry(classes, random);

    return {
        id,
        charType,
        firstName: genFirstName(random),
        lastName: randomEntry(surnames, random),
        genderPres: randomEntry(genders, random),
        race: randomEntry(races, random),
        charClass,
        background: weightedPick(backgrounds, charType, random),
        challenge: weightedPick(challenges, charType, random),
        goal: weightedPick(goals, charType, random),
        patron: pickPatron(patrons, charType, charClass.text, undefined, random)
    };
}
export function rerollCharacter(
    card: Card,
    field: RerollField,
    random: () => number = Math.random
): Card {
    switch (field) {
        case 'firstName':
            return {
                ...card,
                firstName: differentFirstName(card.firstName, random)
            };

        case 'lastName':
            return {
                ...card,
                lastName: differentValue(surnames, card.lastName, random)
            };

        case 'genderPres':
            return {
                ...card,
                genderPres: differentValue(genders, card.genderPres, random)
            };

        case 'race':
            return {
                ...card,
                race: differentEntry(races, card.race, random)
            };

        case 'charClass':
            return {
                ...card,
                charClass: differentEntry(classes, card.charClass, random)
            };

        case 'background':
            return {
                ...card,
                background: differentWeightedEntry(
                    backgrounds,
                    card.background,
                    card.charType,
                    random
                )
            };

        case 'goal':
            return {
                ...card,
                goal: differentWeightedEntry(goals, card.goal, card.charType, random)
            };

        case 'challenge':
            return {
                ...card,
                challenge: differentWeightedEntry(challenges, card.challenge, card.charType, random)
            };

        case 'patron':
            return {
                ...card,
                patron: pickPatron(
                    patrons,
                    card.charType,
                    card.charClass.text,
                    card.patron.text,
                    random
                )
            };
    }
}
