// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';

import { render, screen, within, cleanup } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { describe, it, expect, vi, afterEach } from 'vitest';

import Main from './Main';
import { generateCharacter } from '../characterGenerator';

import { BACKUP_KEY, readLocalBackup, writeLocalBackup } from '../services/collectionBackup';

import { COLLECTION_KEY, writeSessionCollection } from '../services/collectionStorage';

import type { Collection } from '../models/Collection';

const pwaMock = vi.hoisted(() => ({
    state: {
        supported: true,
        ready: true,
        online: true,
        available: false,
        checking: false,
        applying: false,
        message: '',
        error: ''
    },
    apply: vi.fn()
}));

vi.mock('../pwaUpdates', () => ({
    subscribeToUpdates: vi.fn(() => () => {}),
    getPWAState: () => pwaMock.state,
    applyAvailableUpdate: pwaMock.apply
}));

afterEach(() => {
    cleanup();
    sessionStorage.clear();
    localStorage.removeItem('npcinator.diagnostics');
    localStorage.removeItem('npcinator.collection.backup');

    pwaMock.state = {
        supported: true,
        ready: true,
        online: true,
        available: false,
        checking: false,
        applying: false,
        message: '',
        error: ''
    };

    pwaMock.apply.mockClear();
    vi.restoreAllMocks();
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
describe('Non-destructive collection restoration', () => {
    it.each([
        ['invalid JSON', '{invalid'],
        [
            'unsupported version',
            JSON.stringify({
                version: 999,
                charType: 'Character',
                cards: [],
                deletedCard: null,
                nextId: 0
            })
        ],
        [
            'invalid card',
            JSON.stringify({
                version: 1,
                charType: 'Character',
                cards: [{ id: 0 }],
                deletedCard: null,
                nextId: 1
            })
        ]
    ])('preserves stored data containing %s', async (_label, raw) => {
        const interaction = userEvent.setup();

        sessionStorage.setItem('npcinator.collection', raw);

        render(<Main />);

        expect(screen.getByText(/The previous session could not be restored/)).toBeVisible();

        expect(sessionStorage.getItem('npcinator.collection')).toBe(raw);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Scry'
            })
        );

        expect(sessionStorage.getItem('npcinator.collection')).toBe(raw);
    });

    it('does not overwrite storage after an initial read failure', async () => {
        const interaction = userEvent.setup();

        const raw = JSON.stringify({
            version: 1,
            charType: 'Character',
            cards: [],
            deletedCard: null,
            nextId: 0
        });

        sessionStorage.setItem('npcinator.collection', raw);

        const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
            throw new Error('Storage temporarily inaccessible');
        });

        render(<Main />);

        read.mockRestore();

        expect(screen.getByText(/Session saving is unavailable/)).toBeVisible();

        await interaction.click(
            screen.getByRole('button', {
                name: 'Scry'
            })
        );

        expect(sessionStorage.getItem('npcinator.collection')).toBe(raw);
    });

    it('preserves invalid storage when an update is requested', async () => {
        const interaction = userEvent.setup();

        const raw = '{invalid';

        sessionStorage.setItem('npcinator.collection', raw);

        pwaMock.state.available = true;

        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);

        render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Update available'
            })
        );

        expect(confirm).toHaveBeenCalledTimes(1);

        expect(pwaMock.apply).not.toHaveBeenCalled();

        expect(sessionStorage.getItem('npcinator.collection')).toBe(raw);
    });
});
describe('Safe application updates', () => {
    it('requires manual activation even for an empty saved session', async () => {
        const interaction = userEvent.setup();

        pwaMock.state.available = true;

        render(<Main />);

        expect(pwaMock.apply).not.toHaveBeenCalled();

        const button = screen.getByRole('button', {
            name: 'Update available'
        });

        expect(button).toBeEnabled();

        await interaction.click(button);

        expect(pwaMock.apply).toHaveBeenCalledTimes(1);
    });
    it('does not automatically update while offline', () => {
        pwaMock.state.available = true;
        pwaMock.state.online = false;

        render(<Main />);

        expect(pwaMock.apply).not.toHaveBeenCalled();

        expect(
            screen.getByRole('button', {
                name: 'Update available'
            })
        ).toBeDisabled();
    });

    it('does not automatically retry a failed update', () => {
        pwaMock.state.available = true;
        pwaMock.state.error = 'Update failed';

        render(<Main />);

        expect(pwaMock.apply).not.toHaveBeenCalled();

        expect(
            screen.getByRole('button', {
                name: 'Update available'
            })
        ).toBeEnabled();
    });

    it('prevents repeated activation while updating', () => {
        pwaMock.state.available = true;
        pwaMock.state.applying = true;

        render(<Main />);

        expect(pwaMock.apply).not.toHaveBeenCalled();

        expect(
            screen.getByRole('button', {
                name: 'Updating…'
            })
        ).toBeDisabled();
    });

    it('offers a manual update for an active collection', async () => {
        const interaction = userEvent.setup();

        const first = render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Scry'
            })
        );

        first.unmount();

        pwaMock.state.available = true;

        render(<Main />);

        expect(screen.getAllByRole('article')).toHaveLength(1);

        expect(pwaMock.apply).not.toHaveBeenCalled();

        await interaction.click(
            screen.getByRole('button', {
                name: 'Update available'
            })
        );

        expect(pwaMock.apply).toHaveBeenCalledTimes(1);
    });

    it('does not automatically update with recovery pending', async () => {
        const interaction = userEvent.setup();

        const first = render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Scry'
            })
        );

        await interaction.click(
            screen.getByRole('button', {
                name: 'Delete NPC'
            })
        );

        first.unmount();

        pwaMock.state.available = true;

        render(<Main />);

        expect(
            screen.getByRole('button', {
                name: /^Revivify /
            })
        ).toBeVisible();

        expect(pwaMock.apply).not.toHaveBeenCalled();
    });

    it('blocks automatic updates when saving fails', () => {
        pwaMock.state.available = true;

        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        render(<Main />);

        expect(pwaMock.apply).not.toHaveBeenCalled();

        expect(screen.getByText(/Session saving is unavailable/)).toBeVisible();
    });

    it('allows cancellation when saving fails', async () => {
        const interaction = userEvent.setup();

        pwaMock.state.available = true;

        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);

        render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Update available'
            })
        );

        expect(confirm).toHaveBeenCalledTimes(1);

        expect(pwaMock.apply).not.toHaveBeenCalled();
    });

    it('allows an explicitly confirmed unsafe update', async () => {
        const interaction = userEvent.setup();

        pwaMock.state.available = true;

        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Update available'
            })
        );

        expect(pwaMock.apply).toHaveBeenCalledTimes(1);
    });
});
describe('Durable collection recovery', () => {
    function savedCollection(): Collection {
        return {
            charType: 'Villain',
            cards: [generateCharacter(1, 'Villain')],
            deletedCard: generateCharacter(0, 'Hero'),
            nextId: 2
        };
    }

    it('creates a durable backup when generating an NPC', async () => {
        const player = userEvent.setup();

        render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Scry' }));

        const backup = readLocalBackup();

        expect(backup.status).toBe('restored');
        expect(backup.backup?.collection.cards).toHaveLength(1);
    });

    it('automatically restores a missing session', () => {
        const collection = savedCollection();

        writeLocalBackup(collection);

        render(<Main />);

        expect(screen.getAllByRole('article')).toHaveLength(1);

        expect(screen.getByText(/Your collection has been restored/)).toBeVisible();

        expect(
            screen.getByRole('combobox', {
                name: 'Character type'
            })
        ).toHaveValue('Villain');

        expect(
            screen.getByRole('button', {
                name: /^Revivify/
            })
        ).toBeVisible();

        expect(sessionStorage.getItem(COLLECTION_KEY)).not.toBeNull();
    });

    it('continues allocating unique NPC identifiers after recovery', async () => {
        const player = userEvent.setup();

        writeLocalBackup(savedCollection());

        render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Scry' }));

        const collection = readLocalBackup().backup?.collection;

        expect(collection?.cards.map(card => card.id)).toEqual([2, 1]);

        expect(collection?.nextId).toBe(3);
    });

    it('does not rewrite an unchanged backup on restoration', () => {
        const collection = savedCollection();

        writeSessionCollection(collection);
        writeLocalBackup(collection);

        const original = localStorage.getItem(BACKUP_KEY);

        render(<Main />);

        expect(localStorage.getItem(BACKUP_KEY)).toBe(original);
    });

    it('protects invalid session data during automatic recovery', () => {
        sessionStorage.setItem(COLLECTION_KEY, '{invalid');

        writeLocalBackup(savedCollection());

        render(<Main />);

        expect(screen.getAllByRole('article')).toHaveLength(1);

        expect(sessionStorage.getItem(COLLECTION_KEY)).toBe('{invalid');

        expect(screen.getByText(/Your collection has been restored/)).toBeVisible();
    });

    it('protects an invalid durable backup', async () => {
        const player = userEvent.setup();

        localStorage.setItem(BACKUP_KEY, '{invalid');

        render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Scry' }));

        expect(screen.getAllByRole('article')).toHaveLength(1);

        expect(localStorage.getItem(BACKUP_KEY)).toBe('{invalid');
    });

    it('blocks mutations when two collections conflict', () => {
        const collection = savedCollection();

        writeSessionCollection(collection);

        writeLocalBackup({
            ...collection,
            charType: 'Hero'
        });

        render(<Main />);

        expect(
            screen.getByRole('heading', {
                name: 'Two collections await'
            })
        ).toBeVisible();

        expect(screen.getByRole('button', { name: 'Scry' })).toBeDisabled();

        expect(
            screen.getByRole('combobox', {
                name: 'Character type'
            })
        ).toBeDisabled();

        expect(
            screen.getByRole('button', {
                name: /^Revivify/
            })
        ).toBeDisabled();

        expect(
            screen.getByRole('button', {
                name: 'Delete NPC'
            })
        ).toBeDisabled();

        expect(
            screen.getByRole('button', {
                name: 'Re-roll first name'
            })
        ).toBeDisabled();

        expect(
            screen.getByRole('button', {
                name: 'Copy NPC'
            })
        ).toBeEnabled();
    });

    it('retains both collections when conflict resolution is cancelled', async () => {
        const player = userEvent.setup();

        const collection = savedCollection();

        writeSessionCollection(collection);

        writeLocalBackup({
            ...collection,
            charType: 'Hero'
        });

        const originalSession = sessionStorage.getItem(COLLECTION_KEY);

        const originalBackup = localStorage.getItem(BACKUP_KEY);

        vi.spyOn(window, 'confirm').mockReturnValue(false);

        render(<Main />);

        await player.click(
            screen.getByRole('button', {
                name: 'Keep current collection'
            })
        );

        expect(sessionStorage.getItem(COLLECTION_KEY)).toBe(originalSession);

        expect(localStorage.getItem(BACKUP_KEY)).toBe(originalBackup);
    });

    it('retains the current collection after explicit confirmation', async () => {
        const player = userEvent.setup();

        const collection = savedCollection();

        writeSessionCollection(collection);

        writeLocalBackup({
            ...collection,
            charType: 'Hero'
        });

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        await player.click(
            screen.getByRole('button', {
                name: 'Keep current collection'
            })
        );

        expect(readLocalBackup().backup?.collection).toEqual(collection);

        expect(screen.getByRole('button', { name: 'Scry' })).toBeEnabled();
    });

    it('restores the saved collection after explicit confirmation', async () => {
        const player = userEvent.setup();

        const collection = savedCollection();

        writeSessionCollection({
            ...collection,
            charType: 'Hero'
        });

        writeLocalBackup(collection);

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        await player.click(
            screen.getByRole('button', {
                name: 'Restore saved collection'
            })
        );

        expect(
            screen.getByRole('combobox', {
                name: 'Character type'
            })
        ).toHaveValue('Villain');

        expect(screen.getByRole('button', { name: 'Scry' })).toBeEnabled();
    });

    it('protects a backup changed after the page was opened', async () => {
        const player = userEvent.setup();

        render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Scry' }));

        writeLocalBackup(savedCollection(), {
            replaceExisting: true
        });

        const original = localStorage.getItem(BACKUP_KEY);

        await player.click(screen.getByRole('button', { name: 'Scry' }));

        expect(localStorage.getItem(BACKUP_KEY)).toBe(original);

        expect(
            screen.getByRole('heading', {
                name: 'Two collections await'
            })
        ).toBeVisible();
    });

    it('does not resurrect an intentionally emptied collection', async () => {
        const player = userEvent.setup();

        const view = render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Scry' }));

        await player.click(screen.getByRole('button', { name: 'Delete NPC' }));

        await player.click(
            screen.getByRole('button', {
                name: /^Dismiss recovery/
            })
        );

        expect(readLocalBackup().backup?.collection.cards).toHaveLength(0);

        expect(readLocalBackup().backup?.collection.deletedCard).toBeNull();

        view.unmount();

        sessionStorage.removeItem(COLLECTION_KEY);

        render(<Main />);

        expect(screen.queryAllByRole('article')).toHaveLength(0);

        expect(
            screen.queryByRole('button', {
                name: /^Revivify/
            })
        ).not.toBeInTheDocument();
    });
    it('blocks an update when the final save discovers a conflict', async () => {
        const player = userEvent.setup();

        pwaMock.state.available = true;

        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Scry' }));

        const originalSession = sessionStorage.getItem(COLLECTION_KEY);

        writeLocalBackup(savedCollection(), {
            replaceExisting: true
        });

        const competingBackup = localStorage.getItem(BACKUP_KEY);

        await player.click(
            screen.getByRole('button', {
                name: 'Update available'
            })
        );

        expect(pwaMock.apply).not.toHaveBeenCalled();
        expect(confirm).not.toHaveBeenCalled();

        expect(
            screen.getByRole('heading', {
                name: 'Two collections await'
            })
        ).toBeVisible();

        expect(
            screen.getByRole('button', {
                name: 'Update available'
            })
        ).toBeDisabled();

        expect(sessionStorage.getItem(COLLECTION_KEY)).toBe(originalSession);

        expect(localStorage.getItem(BACKUP_KEY)).toBe(competingBackup);
    });

    it('identifies the first NPC in each conflicting collection', () => {
        const current = savedCollection();
        current.cards[0].firstName = 'Aldric';

        const saved = savedCollection();
        saved.cards[0].firstName = 'Thalindra';

        writeSessionCollection(current);
        writeLocalBackup(saved);

        render(<Main />);

        expect(screen.getByText('Starting with Aldric')).toBeVisible();

        expect(screen.getByText('Starting with Thalindra')).toBeVisible();
    });

    it('recreates a backup that disappears during a conflict', async () => {
        const player = userEvent.setup();

        const collection = savedCollection();

        writeSessionCollection(collection);

        writeLocalBackup({
            ...collection,
            charType: 'Hero'
        });

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        localStorage.removeItem(BACKUP_KEY);

        await player.click(
            screen.getByRole('button', {
                name: 'Keep current collection'
            })
        );

        expect(readLocalBackup().backup?.collection).toEqual(collection);

        expect(screen.getByRole('button', { name: 'Scry' })).toBeEnabled();
    });

    it('replaces a damaged competing backup after confirmation', async () => {
        const player = userEvent.setup();

        const collection = savedCollection();

        writeSessionCollection(collection);

        writeLocalBackup({
            ...collection,
            charType: 'Hero'
        });

        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        localStorage.setItem(BACKUP_KEY, '{invalid');

        await player.click(
            screen.getByRole('button', {
                name: 'Keep current collection'
            })
        );

        expect(confirm).toHaveBeenCalledWith(expect.stringContaining('Discard the damaged backup'));

        expect(readLocalBackup().backup?.collection).toEqual(collection);

        expect(screen.getByRole('button', { name: 'Scry' })).toBeEnabled();
    });

    it('preserves a damaged backup when replacement is cancelled', async () => {
        const player = userEvent.setup();

        const collection = savedCollection();

        writeSessionCollection(collection);

        writeLocalBackup({
            ...collection,
            charType: 'Hero'
        });

        vi.spyOn(window, 'confirm').mockReturnValue(false);

        render(<Main />);

        localStorage.setItem(BACKUP_KEY, '{invalid');

        await player.click(
            screen.getByRole('button', {
                name: 'Keep current collection'
            })
        );

        expect(localStorage.getItem(BACKUP_KEY)).toBe('{invalid');

        expect(screen.getByRole('button', { name: 'Scry' })).toBeDisabled();
    });

    it('protects a damaged backup changed during confirmation', async () => {
        const player = userEvent.setup();

        const collection = savedCollection();

        writeSessionCollection(collection);

        writeLocalBackup({
            ...collection,
            charType: 'Hero'
        });

        render(<Main />);

        localStorage.setItem(BACKUP_KEY, '{invalid');

        vi.spyOn(window, 'confirm').mockImplementation(() => {
            localStorage.setItem(BACKUP_KEY, '{changed');
            return true;
        });

        await player.click(
            screen.getByRole('button', {
                name: 'Keep current collection'
            })
        );

        expect(localStorage.getItem(BACKUP_KEY)).toBe('{changed');

        expect(
            screen.getByRole('heading', {
                name: 'Two collections await'
            })
        ).toBeVisible();

        expect(screen.getByRole('button', { name: 'Scry' })).toBeDisabled();
    });

    it('refreshes the displayed reference when the competing collection changes', async () => {
        const player = userEvent.setup();

        const current = savedCollection();
        current.cards[0].firstName = 'Aldric';

        const saved = savedCollection();
        saved.cards[0].firstName = 'Thalindra';

        writeSessionCollection(current);
        writeLocalBackup(saved);

        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        const updated = savedCollection();
        updated.cards[0].firstName = 'Meredith';

        writeLocalBackup(updated, {
            replaceExisting: true
        });

        await player.click(
            screen.getByRole('button', {
                name: 'Keep current collection'
            })
        );

        expect(confirm).not.toHaveBeenCalled();

        expect(screen.getByText('Starting with Meredith')).toBeVisible();

        expect(screen.queryByText('Starting with Thalindra')).not.toBeInTheDocument();

        expect(readLocalBackup().backup?.collection).toEqual(updated);
    });
});
describe('Banish All', () => {
    afterEach(() => {
        localStorage.removeItem('npcinator.beStill');
    });

    function collection(): Collection {
        return {
            charType: 'Villain',
            cards: [generateCharacter(2, 'Villain'), generateCharacter(1, 'Villain')],
            deletedCard: generateCharacter(0, 'Hero'),
            nextId: 3
        };
    }

    function prepareCollection() {
        const current = collection();

        writeSessionCollection(current);
        writeLocalBackup(current);

        localStorage.setItem('npcinator.beStill', 'true');

        return current;
    }

    it('hides Banish All when the collection is empty', () => {
        render(<Main />);

        expect(
            screen.queryByRole('button', {
                name: 'Banish All'
            })
        ).not.toBeInTheDocument();
    });

    it('preserves the collection when banishment is cancelled', async () => {
        const player = userEvent.setup();

        const current = prepareCollection();

        vi.spyOn(window, 'confirm').mockReturnValue(false);

        render(<Main />);

        const originalSession = sessionStorage.getItem(COLLECTION_KEY);

        const originalBackup = localStorage.getItem(BACKUP_KEY);

        await player.click(screen.getByRole('button', { name: 'Banish All' }));

        expect(screen.getAllByRole('article')).toHaveLength(current.cards.length);

        expect(screen.getByRole('button', { name: /^Revivify/ })).toBeVisible();

        expect(sessionStorage.getItem(COLLECTION_KEY)).toBe(originalSession);

        expect(localStorage.getItem(BACKUP_KEY)).toBe(originalBackup);
    });

    it('clears active NPCs and pending Revivify from both stores', async () => {
        const player = userEvent.setup();

        prepareCollection();

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Banish All' }));

        expect(screen.queryAllByRole('article')).toHaveLength(0);

        expect(screen.queryByRole('button', { name: /^Revivify/ })).not.toBeInTheDocument();

        expect(screen.queryByRole('button', { name: 'Banish All' })).not.toBeInTheDocument();

        const expected = {
            charType: 'Villain',
            cards: [],
            deletedCard: null,
            nextId: 3
        };

        expect(readLocalBackup().backup?.collection).toEqual(expected);

        expect(JSON.parse(sessionStorage.getItem(COLLECTION_KEY) ?? '{}')).toMatchObject(expected);

        expect(
            screen.getByRole('combobox', {
                name: 'Character type'
            })
        ).toHaveValue('Villain');

        expect(localStorage.getItem('npcinator.beStill')).toBe('true');

        expect(screen.getByRole('button', { name: 'Scry' })).toHaveFocus();
    });

    it('hides Banish All when only Revivify is pending', () => {
        const current = {
            ...collection(),
            cards: []
        };

        writeSessionCollection(current);
        writeLocalBackup(current);

        render(<Main />);

        expect(screen.queryByRole('button', { name: 'Banish All' })).not.toBeInTheDocument();

        expect(screen.getByRole('button', { name: /^Revivify/ })).toBeVisible();
    });

    it('only offers Banish All with two or more active NPCs', async () => {
        const player = userEvent.setup();

        render(<Main />);

        const scry = screen.getByRole('button', { name: 'Scry' });

        await player.click(scry);

        expect(screen.queryByRole('button', { name: 'Banish All' })).not.toBeInTheDocument();

        await player.click(scry);

        expect(screen.getByRole('button', { name: 'Banish All' })).toBeEnabled();

        await player.click(screen.getAllByRole('button', { name: 'Delete NPC' })[0]);

        expect(screen.queryByRole('button', { name: 'Banish All' })).not.toBeInTheDocument();

        expect(screen.getByRole('button', { name: /^Revivify/ })).toBeVisible();

        await player.click(screen.getByRole('button', { name: /^Revivify/ }));

        expect(screen.getByRole('button', { name: 'Banish All' })).toBeEnabled();
    });

    it('does not resurrect banished NPCs after session loss', async () => {
        const player = userEvent.setup();

        prepareCollection();

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        const view = render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Banish All' }));

        view.unmount();

        sessionStorage.removeItem(COLLECTION_KEY);

        render(<Main />);

        expect(screen.queryAllByRole('article')).toHaveLength(0);

        expect(screen.queryByRole('button', { name: /^Revivify/ })).not.toBeInTheDocument();

        await player.click(screen.getByRole('button', { name: 'Scry' }));

        expect(readLocalBackup().backup?.collection.cards[0].id).toBe(3);
    });

    it('blocks banishment during an unresolved conflict', () => {
        const current = collection();

        writeSessionCollection(current);

        writeLocalBackup({
            ...current,
            charType: 'Hero'
        });

        render(<Main />);

        expect(screen.getByRole('button', { name: 'Banish All' })).toBeDisabled();
    });

    it('preserves NPCs when banishment discovers a new conflict', async () => {
        const player = userEvent.setup();

        const current = prepareCollection();

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        writeLocalBackup(
            {
                ...current,
                charType: 'Hero'
            },
            {
                replaceExisting: true
            }
        );

        const competingBackup = localStorage.getItem(BACKUP_KEY);

        await player.click(screen.getByRole('button', { name: 'Banish All' }));

        expect(screen.getAllByRole('article')).toHaveLength(2);

        expect(
            screen.getByRole('heading', {
                name: 'Two collections await'
            })
        ).toBeVisible();

        expect(localStorage.getItem(BACKUP_KEY)).toBe(competingBackup);
    });

    it('persists banishment before the reverse animation finishes', async () => {
        const player = userEvent.setup();

        prepareCollection();

        localStorage.setItem('npcinator.beStill', 'false');

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        const view = render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Banish All' }));

        expect(view.container.querySelectorAll('.card-banishing')).toHaveLength(2);

        expect(view.container.querySelectorAll('.scry-reverse')).toHaveLength(2);

        expect(readLocalBackup().backup?.collection.cards).toHaveLength(0);

        expect(JSON.parse(sessionStorage.getItem(COLLECTION_KEY) ?? '{}').cards).toHaveLength(0);

        expect(screen.getByRole('button', { name: 'Scry' })).toBeDisabled();

        view.unmount();

        sessionStorage.removeItem(COLLECTION_KEY);

        render(<Main />);

        expect(screen.queryAllByRole('article')).toHaveLength(0);
    });
    it('restores focus to Scry when banishment finishes', async () => {
        const player = userEvent.setup();

        prepareCollection();

        localStorage.setItem('npcinator.beStill', 'false');

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(<Main />);

        await player.click(screen.getByRole('button', { name: 'Banish All' }));

        const scry = screen.getByRole('button', { name: 'Scry' });

        expect(scry).toBeDisabled();

        await player.click(screen.getByRole('checkbox', { name: /^Be still!/ }));

        expect(scry).toBeEnabled();
        expect(scry).toHaveFocus();

        expect(screen.queryAllByRole('article')).toHaveLength(0);
    });
});
