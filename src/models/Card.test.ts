import {
    describe,
    it,
    expect
} from 'vitest';

import {
    cardToText
} from './Card';

import type { Card } from './Card';

const character: Card = {
    id: 1,
    charType: 'Villain',
    firstName: 'Aumorf',
    lastName: 'Pascal',
    genderPres: 'A masculine',
    race: {
        text: 'Gold Dragonborn',
        references: [{ text: 'PHB p.32' }]
    },
    charClass: {
        text: 'Druid',
        references: [{ text: 'PHB p.65' }]
    },
    background: {
        text: 'a ringleader'
    },
    goal: {
        text: 'seeking immortality'
    },
    challenge: {
        text: 'fear the number 8'
    },
    patron: {
        text: 'Charmalaine'
    }
};

describe('NPC clipboard formatting', () => {
    it('formats the complete NPC as plain text', () => {
        expect(cardToText(character)).toBe(
            'Aumorf Pascal — Villain\n\n' +
            'A masculine Gold Dragonborn and Druid.\n\n' +
            'They were a ringleader. ' +
            'They are seeking immortality. ' +
            'They fear the number 8. ' +
            'They follow Charmalaine.\n\n' +
            'References: PHB p.32 PHB p.65'
        );
    });

    it('includes the current attribute values', () => {
        const updated = {
            ...character,
            goal: {
                text: 'seeking redemption'
            }
        };

        expect(cardToText(updated))
            .toContain('They are seeking redemption.');

        expect(cardToText(updated))
            .not.toContain('seeking immortality');
    });

    it('does not duplicate punctuation', () => {
        const updated = {
            ...character,
            goal: {
                text: 'seeking immortality.'
            }
        };

        expect(cardToText(updated))
            .not.toContain('..');
    });

    it('omits an empty references section', () => {
        const updated = {
            ...character,
            race: { text: 'Gold Dragonborn' },
            charClass: { text: 'Druid' }
        };

        expect(cardToText(updated))
            .not.toContain('References:');
    });

    it('excludes interface controls', () => {
        const output = cardToText(character);

        expect(output).not.toContain('↻');
        expect(output).not.toContain('Copy NPC');
        expect(output).not.toContain('Delete NPC');
    });
});