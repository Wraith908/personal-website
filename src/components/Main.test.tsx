// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';

import { render, screen, within, cleanup } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { describe, it, expect, vi, afterEach } from 'vitest';

import Main from './Main';

vi.mock('../pwaUpdates', () => ({
    subscribeToUpdates: vi.fn(() => () => {}),
    applyAvailableUpdate: vi.fn()
}));

afterEach(() => {
    cleanup();
    sessionStorage.clear();
});

describe('NPCinator main screen', () => {
    it('renders the application heading', () => {
        render(<Main />);

        expect(
            screen.getByRole('heading', {
                name: 'NPCinator'
            })
        ).toBeInTheDocument();
    });
    it('renders the application logo with descriptive alternative text', () => {
        render(<Main />);

        const logo = screen.getByRole('img', {
            name: 'Theatrical comedy and drama mask'
        });

        expect(logo).toBeVisible();
        expect(logo).toHaveAttribute('src', expect.stringContaining('AppLogo.png'));
    });
    it('displays the brand tagline', () => {
        render(<Main />);

        expect(screen.getByText('Strangers in Fiction')).toBeInTheDocument();
    });
    it('starts without generated cards', () => {
        render(<Main />);
        expect(screen.queryByRole('article')).not.toBeInTheDocument();
    });

    it('defaults to Character', () => {
        render(<Main />);

        expect(screen.getByRole('combobox')).toHaveValue('Character');
    });

    it('offers all supported character types', () => {
        render(<Main />);

        const selector = screen.getByRole('combobox');

        expect(
            within(selector)
                .getAllByRole('option')
                .map(option => option.textContent)
        ).toEqual(['Character', 'Villain', 'Lackey', 'Hero', 'Sidekick']);
    });

    it.each(['Character', 'Villain', 'Lackey', 'Hero', 'Sidekick'])(
        'generates a complete %s card',
        async type => {
            const interaction = userEvent.setup();

            const { container } = render(<Main />);

            await interaction.selectOptions(screen.getByRole('combobox'), type);

            await interaction.click(
                screen.getByRole('button', {
                    name: 'Scry'
                })
            );

            const cards = container.querySelectorAll('.card');

            expect(cards).toHaveLength(1);

            const card = cards[0] as HTMLElement;

            expect(card.querySelector('.cardType')).toHaveTextContent(type);

            expect(card.querySelector('.cardName')?.textContent?.trim()).toBeTruthy();

            expect(within(card).getByText(/References:/)).toBeInTheDocument();

            expect(card).toHaveTextContent('They were');
            const patron = card.querySelector('[data-field="patron"]');

            expect(patron).toBeInTheDocument();
            expect(patron?.textContent?.trim()).toBeTruthy();
        }
    );

    it('preserves existing cards when generating another', async () => {
        const interaction = userEvent.setup();

        const { container } = render(<Main />);

        const generate = screen.getByRole('button', {
            name: 'Scry'
        });

        await interaction.click(generate);

        const original = container.querySelector('.card')?.textContent;

        await interaction.selectOptions(screen.getByRole('combobox'), 'Villain');

        await interaction.click(generate);

        const cards = container.querySelectorAll('.card');

        expect(cards).toHaveLength(2);
        expect(cards[1].textContent).toBe(original);

        expect(cards[0].querySelector('.cardType')).toHaveTextContent('Villain');
    });
});

describe('Encounter introduction', () => {
    it.each([
        ['Character', 'Who is that I see yonder?'],
        ['Villain', 'What manner of darkness approaches?'],
        ['Lackey', 'Whose bidding does this one serve?'],
        ['Hero', 'Who shall rise to meet the hour?'],
        ['Sidekick', 'Who might accompany us on our travels?']
    ])('displays the correct introduction for %s', async (type, phrase) => {
        const interaction = userEvent.setup();
        const { container } = render(<Main />);

        await interaction.selectOptions(screen.getByRole('combobox'), type);

        expect(screen.getByText(phrase)).toBeInTheDocument();

        expect(container.querySelectorAll('.card')).toHaveLength(0);
    });

    it('provides an accessible character type selector', () => {
        render(<Main />);

        expect(
            screen.getByRole('combobox', {
                name: 'Character type'
            })
        ).toHaveValue('Character');
    });

    it('displays the default encounter introduction', () => {
        render(<Main />);

        expect(screen.getByText('Who is that I see yonder?')).toBeInTheDocument();
    });
});

describe('NPC field re-roll controls', () => {
    const fields = [
        ['firstName', 'first name'],
        ['lastName', 'surname'],
        ['genderPres', 'gender'],
        ['race', 'ancestry'],
        ['charClass', 'class'],
        ['background', 'background'],
        ['goal', 'goal'],
        ['challenge', 'challenge'],
        ['patron', 'patron']
    ] as const;

    it.each(fields)('independently re-rolls %s', async (field, label) => {
        const interaction = userEvent.setup();

        const { container } = render(<Main />);

        const generate = screen.getByRole('button', {
            name: 'Scry'
        });

        await interaction.click(generate);
        await interaction.click(generate);

        const cards = container.querySelectorAll('.card');

        const target = cards[0] as HTMLElement;
        const other = cards[1] as HTMLElement;

        const otherBefore = other.textContent;

        const before = Object.fromEntries(
            fields.map(([key]) => [key, target.querySelector(`[data-field="${key}"]`)?.textContent])
        );

        await interaction.click(
            within(target).getByRole('button', {
                name: `Re-roll ${label}`
            })
        );

        const updated = container.querySelectorAll('.card')[0];

        for (const [key] of fields) {
            const value = updated.querySelector(`[data-field="${key}"]`)?.textContent;

            if (key === field) {
                expect(value).not.toBe(before[key]);
            } else {
                expect(value).toBe(before[key]);
            }
        }

        expect(container.querySelectorAll('.card')[1].textContent).toBe(otherBefore);

        expect(container.querySelectorAll('.card')).toHaveLength(2);
    });

    it('preserves the original character type', async () => {
        const interaction = userEvent.setup();

        const { container } = render(<Main />);

        await interaction.selectOptions(screen.getByRole('combobox'), 'Hero');

        await interaction.click(screen.getByRole('button', { name: 'Scry' }));

        await interaction.selectOptions(screen.getByRole('combobox'), 'Villain');

        await interaction.click(
            screen.getByRole('button', {
                name: 'Re-roll goal'
            })
        );

        expect(container.querySelector('.cardType')).toHaveTextContent('Hero');
    });
});
describe('NPC card management', () => {
    it('copies the current NPC', async () => {
        const interaction = userEvent.setup();

        const { container } = render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: /^Scry$/
            })
        );

        const card = container.querySelector('.card') as HTMLElement;

        await interaction.click(
            within(card).getByRole('button', {
                name: 'Re-roll goal'
            })
        );

        const goal = card.querySelector('[data-field="goal"]')?.textContent;

        await interaction.click(
            within(card).getByRole('button', {
                name: 'Copy NPC'
            })
        );

        expect(await within(card).findByText('✓ Copied')).toBeInTheDocument();

        const clipboard = await navigator.clipboard.readText();

        expect(clipboard).toContain(goal);
        expect(clipboard).not.toContain('Copy NPC');
        expect(clipboard).not.toContain('Delete NPC');
    });

    it('reports clipboard failures', async () => {
        const interaction = userEvent.setup();

        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(
            new Error('Permission denied')
        );

        render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: /^Scry$/
            })
        );

        await interaction.click(
            screen.getByRole('button', {
                name: 'Copy NPC'
            })
        );

        expect(await screen.findByText(/Copy failed/)).toBeInTheDocument();
    });

    it('deletes only the selected NPC', async () => {
        const interaction = userEvent.setup();

        const { container } = render(<Main />);

        const generate = screen.getByRole('button', {
            name: /^Scry$/
        });

        await interaction.click(generate);
        await interaction.click(generate);

        const cards = container.querySelectorAll('.card');

        const remaining = cards[1].textContent;

        await interaction.click(
            within(cards[0] as HTMLElement).getByRole('button', {
                name: 'Delete NPC'
            })
        );

        expect(container.querySelectorAll('.card')).toHaveLength(1);

        expect(container.querySelector('.card')?.textContent).toBe(remaining);
    });

    it('restores the deleted NPC in its original position', async () => {
        const interaction = userEvent.setup();

        const { container } = render(<Main />);

        const generate = screen.getByRole('button', {
            name: /^Scry$/
        });

        await interaction.click(generate);
        await interaction.click(generate);
        await interaction.click(generate);

        const cards = container.querySelectorAll('.card');

        const original = Array.from(cards).map(card => card.textContent);

        await interaction.click(
            within(cards[1] as HTMLElement).getByRole('button', {
                name: 'Delete NPC'
            })
        );

        await interaction.click(
            screen.getByRole('button', {
                name: /^Revivify .+ — undo deletion of .+$/
            })
        );

        expect(
            Array.from(container.querySelectorAll('.card')).map(card => card.textContent)
        ).toEqual(original);
    });

    it('can restore the last remaining NPC', async () => {
        const interaction = userEvent.setup();

        const { container } = render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: /^Scry$/
            })
        );

        await interaction.click(
            screen.getByRole('button', {
                name: 'Delete NPC'
            })
        );

        expect(container.querySelectorAll('.card')).toHaveLength(0);

        await interaction.click(
            screen.getByRole('button', {
                name: /^Revivify .+ — undo deletion of .+$/
            })
        );

        expect(container.querySelectorAll('.card')).toHaveLength(1);
    });

    it('can dismiss the undo notification', async () => {
        const interaction = userEvent.setup();

        render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: /^Scry$/
            })
        );

        await interaction.click(
            screen.getByRole('button', {
                name: 'Delete NPC'
            })
        );

        await interaction.click(
            screen.getByRole('button', {
                name: /^Dismiss recovery of .+$/
            })
        );

        expect(
            screen.queryByRole('button', {
                name: /^Revivify .+ — undo deletion of .+$/
            })
        ).not.toBeInTheDocument();
    });
});
