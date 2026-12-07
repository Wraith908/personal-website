import { describe, it, expect, vi, afterEach } from 'vitest';
import {
    generateCharacter,
    rerollCharacter,
    characterTypes,
    genFirstName
} from './characterGenerator';

import type { RerollField } from './models/Card';

import { cardReferences } from './models/Card';
import { entryWeight } from './weightedPick';

afterEach(() => {
    vi.restoreAllMocks();
});

const fields: RerollField[] = [
    'firstName',
    'lastName',
    'genderPres',
    'race',
    'charClass',
    'background',
    'goal',
    'challenge',
    'patron'
];

describe('Character generation', () => {
    it.each(characterTypes)('repeats a full %s with the same random sequence', type => {
        vi.spyOn(Math, 'random').mockImplementation(() => {
            throw new Error('Generation must use the supplied random function');
        });

        function generateFromStart() {
            const rolls = [0.12, 0.83, 0.36, 0.69];
            let index = 0;

            return generateCharacter(1, type, () => rolls[index++ % rolls.length]);
        }

        expect(generateFromStart()).toEqual(generateFromStart());
    });
    it.each(characterTypes)('generates a complete %s', type => {
        const card = generateCharacter(1, type);

        expect(card.id).toBe(1);
        expect(card.charType).toBe(type);

        for (const field of fields) {
            const value = card[field];

            expect(typeof value === 'string' ? value.trim() : value.text.trim()).not.toBe('');
        }
    });
});

describe('Individual field re-roll', () => {
    it.each(fields)('repeats a %s re-roll with the same random value', field => {
        const original = generateCharacter(1, 'Hero', () => 0.12);

        vi.spyOn(Math, 'random').mockImplementation(() => {
            throw new Error('Re-roll must use the supplied random function');
        });

        const random = () => 0.83;
        const updated = rerollCharacter(original, field, random);

        expect(updated).toEqual(rerollCharacter(original, field, random));
    });
    it.each(fields)('changes only %s', field => {
        const original = generateCharacter(1, 'Hero');

        const before = JSON.stringify(original);

        const updated = rerollCharacter(original, field);

        expect(updated).not.toBe(original);

        const originalValue = original[field];
        const updatedValue = updated[field];

        expect(typeof updatedValue === 'string' ? updatedValue : updatedValue.text).not.toBe(
            typeof originalValue === 'string' ? originalValue : originalValue.text
        );

        for (const key of fields) {
            if (key !== field) {
                expect(updated[key]).toBe(original[key]);
            }
        }

        expect(updated.id).toBe(original.id);
        expect(updated.charType).toBe(original.charType);

        expect(JSON.stringify(original)).toBe(before);
    });

    it.each(['background', 'goal', 'challenge'] as const)(
        'retains character-type eligibility for %s',
        field => {
            for (const type of characterTypes) {
                let card = generateCharacter(1, type);

                for (let i = 0; i < 20; i++) {
                    card = rerollCharacter(card, field);

                    expect(entryWeight(card[field], type)).toBeGreaterThan(0);
                }
            }
        }
    );

    it('preserves complete dataset metadata', () => {
        const original = generateCharacter(1, 'Villain');

        const updated = rerollCharacter(original, 'firstName');

        expect(updated.background).toBe(original.background);
        expect(updated.goal).toBe(original.goal);
        expect(updated.challenge).toBe(original.challenge);
        expect(updated.patron).toBe(original.patron);
    });

    it('derives references from current selections', () => {
        const original = {
            ...generateCharacter(1, 'Character'),
            race: {
                text: 'Test ancestry',
                references: [{ text: 'OLD-REFERENCE' }]
            }
        };

        expect(cardReferences(original)).toContain('OLD-REFERENCE');

        const updated = rerollCharacter(original, 'race');

        expect(cardReferences(updated)).not.toContain('OLD-REFERENCE');

        expect(cardReferences(original)).toContain('OLD-REFERENCE');
    });

    it('deduplicates identical references', () => {
        const card = {
            ...generateCharacter(1, 'Character'),
            race: {
                text: 'Test ancestry',
                references: [{ text: 'TEST-REFERENCE' }]
            },
            charClass: {
                text: 'Test class',
                references: [{ text: 'TEST-REFERENCE' }]
            }
        };

        expect(cardReferences(card).split('TEST-REFERENCE').length - 1).toBe(1);
    });

    it('terminates when first-name generation repeats', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);

        const original = generateCharacter(1, 'Character');

        const updated = rerollCharacter(original, 'firstName');

        expect(updated.firstName).toBe(original.firstName);
    });
});

describe('First-name generation', () => {
    function sampleNames(count: number): string[] {
        let seed = 604;

        const random = () => {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
        };

        return Array.from({ length: count }, () => genFirstName(random));
    }

    it('repeats a name sequence from the same seed', () => {
        expect(sampleNames(20)).toEqual(sampleNames(20));
    });

    it('generates correctly formatted names', () => {
        for (const name of sampleNames(500)) {
            expect(name).toMatch(/^[A-Z][a-z]+$/);
            expect(name.length).toBeGreaterThanOrEqual(4);
            expect(name.length).toBeLessThanOrEqual(30);
        }
    });

    it('retains name diversity', () => {
        const names = sampleNames(500);

        expect(new Set(names).size).toBeGreaterThanOrEqual(475);

        expect(new Set(names.map(name => name.length)).size).toBeGreaterThanOrEqual(5);
    });

    it('supports short names', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);

        expect(genFirstName()).toBe('Baba');
    });

    it('supports longer names', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.999999);

        const name = genFirstName();
        expect(name).toBe('Auqqauqqauqqauqqauwn');
    });
});
