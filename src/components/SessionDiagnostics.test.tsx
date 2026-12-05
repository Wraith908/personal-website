// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import '@testing-library/jest-dom/vitest';

import SessionDiagnostics from './SessionDiagnostics';

import { DIAGNOSTICS_KEY, recordDiagnostic, readDiagnostics } from '../services/diagnostics';

function openDiagnostics() {
    const view = render(<SessionDiagnostics />);

    const details = view.container.querySelector('details');

    if (!details) {
        throw new Error('Diagnostic section not found');
    }

    details.open = true;

    fireEvent(details, new Event('toggle'));

    return screen.getByRole('textbox', {
        name: 'Diagnostic history'
    });
}

describe('Session diagnostics interface', () => {
    beforeEach(() => {
        localStorage.removeItem(DIAGNOSTICS_KEY);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        localStorage.removeItem(DIAGNOSTICS_KEY);
        sessionStorage.clear();
    });

    it('is collapsed by default', () => {
        const view = render(<SessionDiagnostics />);

        expect(view.container.querySelector('details')).not.toHaveAttribute('open');
    });

    it('displays recorded diagnostics when opened', () => {
        recordDiagnostic('collection-restoration', {
            status: 'restored',
            cards: 3
        });

        const report = openDiagnostics();

        expect((report as HTMLTextAreaElement).value).toContain('collection-restoration');

        expect((report as HTMLTextAreaElement).value).toContain('cards=3');

        expect(report).toHaveAttribute('readonly');
    });

    it('refreshes the displayed history', async () => {
        const interaction = userEvent.setup();

        const report = openDiagnostics();

        recordDiagnostic('new-event');

        await interaction.click(
            screen.getByRole('button', {
                name: /^Refresh$/
            })
        );

        expect((report as HTMLTextAreaElement).value).toContain('new-event');
    });

    it('copies the latest diagnostic history', async () => {
        const interaction = userEvent.setup();

        openDiagnostics();

        recordDiagnostic('latest-event');

        const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Copy diagnostics'
            })
        );

        expect(writeText).toHaveBeenCalledWith(expect.stringContaining('latest-event'));

        expect(screen.getByText('Diagnostics copied.')).toBeVisible();
    });

    it('offers manual copying when clipboard access fails', async () => {
        const interaction = userEvent.setup();

        recordDiagnostic('retained-event');

        const report = openDiagnostics();

        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
            new Error('Clipboard unavailable')
        );

        await interaction.click(
            screen.getByRole('button', {
                name: 'Copy diagnostics'
            })
        );

        expect(screen.getByText(/Select and copy the diagnostic text/)).toBeVisible();

        expect((report as HTMLTextAreaElement).value).toContain('retained-event');
    });

    it('retains history when clearing is cancelled', async () => {
        const interaction = userEvent.setup();

        recordDiagnostic('retained-event');

        openDiagnostics();

        vi.spyOn(window, 'confirm').mockReturnValue(false);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Clear diagnostics'
            })
        );

        expect(readDiagnostics()).toHaveLength(1);
    });

    it('clears diagnostics without clearing the collection', async () => {
        const interaction = userEvent.setup();

        recordDiagnostic('old-event');

        sessionStorage.setItem('npcinator.collection', 'collection-data');

        const report = openDiagnostics();

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        await interaction.click(
            screen.getByRole('button', {
                name: 'Clear diagnostics'
            })
        );

        expect(readDiagnostics()).toEqual([]);

        expect(report).toHaveValue('No diagnostic events recorded.');

        expect(sessionStorage.getItem('npcinator.collection')).toBe('collection-data');
    });

    it('reports failure when clearing is unavailable', async () => {
        const interaction = userEvent.setup();

        openDiagnostics();

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        const remove = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        await interaction.click(
            screen.getByRole('button', {
                name: 'Clear diagnostics'
            })
        );

        expect(screen.getByText('Unable to clear diagnostic history.')).toBeVisible();

        remove.mockRestore();
    });
});
