
import { describe, it, expect, vi } from 'vitest';

import type { PatronEntry } from './models/DataEntry';

import {
    alignmentGroup,
    patronCategory,
    compatibilityWeight,
    patronWeights,
    pickPatron,
    patronPrefix
} from './patronSelection';

import patronData from './data/patron.json';

const dataset = patronData.Patron as PatronEntry[];

const good: PatronEntry = {
    text: 'Bahamut',
    type: 'god',
    alignment: 'LG'
};

const evil: PatronEntry = {
    text: 'Dispater',
    type: 'Archduke of Dis',
    alignment: 'LE'
};

const neutral: PatronEntry = {
    text: 'Nature spirit',
    alignment: 'NN'
};

const unknown: PatronEntry = {
    text: 'Unknown patron'
};

const fey: PatronEntry = {
    text: 'Queen Titania',
    type: 'Summer Queen',
    alignment: 'CG'
};

const mage: PatronEntry = {
    text: 'Mordenkainen',
    type: 'legendary mage'
};

const faction: PatronEntry = {
    text: 'the Harpers',
    type: 'faction'
};

describe('patron alignment', () => {
    it.each(['LG', 'NG', 'CG'])(
        'recognises good alignment %s',
        alignment => {
            expect(alignmentGroup({
                text: 'Test', alignment
            })).toBe('good');
        }
    );

    it.each(['LN', 'NN', 'TN', 'N', 'CN'])(
        'recognises neutral alignment %s',
        alignment => {
            expect(alignmentGroup({
                text: 'Test', alignment
            })).toBe('neutral');
        }
    );

    it.each(['LE', 'NE', 'CE'])(
        'recognises evil alignment %s',
        alignment => {
            expect(alignmentGroup({
                text: 'Test', alignment
            })).toBe('evil');
        }
    );

    it('handles missing alignment', () => {
        expect(alignmentGroup(unknown))
            .toBe('unknown');
    });

    it('handles casing and whitespace', () => {
        expect(alignmentGroup({
            text: 'Test', alignment: ' cg '
        })).toBe('good');
    });
});

describe('patron categories', () => {
    it.each([
        [good, 'deity'],
        [evil, 'fiend'],
        [fey, 'fey'],
        [mage, 'mage'],
        [faction, 'faction'],
        [unknown, 'unknown']
    ] as const)(
        'classifies %j as %s',
        (patron, category) => {
            expect(patronCategory(patron))
                .toBe(category);
        }
    );

    it('prioritises explicit categories', () => {
        expect(patronCategory({
            ...unknown,
            category: 'celestial'
        })).toBe('celestial');
    });

    it('recognises generic celestial patrons', () => {
        expect(patronCategory({
            text: 'an angelic deva',
            type: 'patron'
        })).toBe('celestial');
    });

    it('recognises dragons', () => {
        expect(patronCategory({
            text: 'Tamarand',
            type: 'ancient gold dragon'
        })).toBe('dragon');
    });

    it('classifies dracoliches as undead', () => {
        expect(patronCategory({
            text: 'a dracolich',
            type: 'patron'
        })).toBe('undead');
    });
});

describe('patron weighting', () => {
    const entries = [
        good, evil, neutral, unknown
    ];

    it('balances general Characters', () => {
        expect(patronWeights(
            entries, 'Character', 'Unknown class'
        )).toEqual([25, 25, 25, 25]);
    });

    it('moderately favours good for Sidekicks', () => {
        expect(patronWeights(
            entries, 'Sidekick', 'Unknown class'
        )).toEqual([35, 15, 25, 25]);
    });

    it('favours good for Heroes', () => {
        expect(patronWeights(
            entries, 'Hero', 'Unknown class'
        )).toEqual([62, 3, 17, 18]);
    });

    it('favours evil for Villains', () => {
        expect(patronWeights(
            entries, 'Villain', 'Unknown class'
        )).toEqual([2, 67, 15, 16]);
    });

    it('favours evil for Lackeys', () => {
        expect(patronWeights(
            entries, 'Lackey', 'Unknown class'
        )).toEqual([7, 50, 22, 21]);
    });

    it('adjusts for unequal group sizes', () => {
        const weights = patronWeights(
            [
                good,
                { ...good, text: 'Another deity' },
                evil,
                neutral,
                unknown
            ],
            'Character',
            'Unknown class'
        );

        expect(weights)
            .toEqual([12.5, 12.5, 25, 25, 25]);
    });

    it('balances the real patron dataset', () => {
        const weights = patronWeights(
            dataset, 'Character', 'Unknown class'
        );

        for (const group of [
            'good', 'neutral', 'evil', 'unknown'
        ]) {
            const total = dataset.reduce(
                (sum, patron, index) =>
                    sum + (
                        alignmentGroup(patron) === group
                            ? weights[index]
                            : 0
                    ),
                0
            );

            expect(total).toBeCloseTo(25);
        }
    });

    it('favours deities for clerics', () => {
        expect(compatibilityWeight(
            good, 'Life Domain Cleric'
        )).toBe(3);
    });

    it('favours fey for Archfey Warlocks', () => {
        expect(compatibilityWeight(
            fey, 'Archfey Warlock (Pact of the Tome)'
        )).toBe(12);
    });

    it('recognises NPC warlock statblocks', () => {
        expect(compatibilityWeight(
            evil, 'Warlock of the Fiend'
        )).toBe(12);
    });

    it('discourages incompatible warlock patrons', () => {
        expect(compatibilityWeight(
            good, 'Fiend Warlock'
        )).toBe(0.15);
    });

    it('favours mages for wizards', () => {
        expect(compatibilityWeight(
            mage, 'Evocation Wizard'
        )).toBe(3);
    });

    it('supports unrecognised classes', () => {
        expect(compatibilityWeight(
            unknown, 'Merchant'
        )).toBe(1);
    });

    it('handles incomplete alignment groups', () => {
        const weights = patronWeights(
            [good, fey], 'Character', 'Cleric'
        );

        expect(weights.every(
            weight => Number.isFinite(weight) &&
                weight > 0
        )).toBe(true);
    });
});

describe('patron selection', () => {
    it('uses cumulative weighted selection', () => {
        const random = vi.spyOn(Math, 'random')
            .mockReturnValue(0);

        try {
            expect(pickPatron(
                [good, evil], 'Hero', 'Cleric'
            )).toEqual(good);
        } finally {
            random.mockRestore();
        }
    });

    it('excludes the existing patron', () => {
        expect(pickPatron(
            [good, evil],
            'Hero',
            'Cleric',
            good.text
        )).toEqual(evil);
    });

    it('handles a single available patron', () => {
        expect(pickPatron(
            [good], 'Hero', 'Cleric', good.text
        )).toEqual(good);
    });

    it('rejects an empty dataset', () => {
        expect(() => pickPatron(
            [], 'Character', 'Fighter'
        )).toThrow('No patrons available');
    });
});

describe('patron narrative', () => {
    it('uses worship for deities', () => {
        expect(patronPrefix(good, 'Cleric'))
            .toBe('They worship ');
    });

    it('uses affiliation for factions', () => {
        expect(patronPrefix(faction, 'Rogue'))
            .toBe('They are affiliated with ');
    });

    it('uses study for legendary mages', () => {
        expect(patronPrefix(mage, 'Wizard'))
            .toBe('They study the works of ');
    });

    it('describes compatible warlock power', () => {
        expect(patronPrefix(fey, 'Archfey Warlock'))
            .toBe('They draw their power from ');
    });

    it('does not imply an incompatible pact', () => {
        expect(patronPrefix(good, 'Fiend Warlock'))
            .toBe('They worship ');
    });

    it('retains generic wording for unknown patrons', () => {
        expect(patronPrefix(unknown, 'Fighter'))
            .toBe('They follow ');
    });
});
