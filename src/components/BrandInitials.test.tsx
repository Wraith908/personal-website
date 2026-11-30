// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';

import { render, screen, cleanup, waitFor } from '@testing-library/react';

import { describe, it, expect, vi, afterEach } from 'vitest';

import BrandInitials from './BrandInitials';

const originalFonts = Object.getOwnPropertyDescriptor(document, 'fonts');

function mockFonts(load: unknown) {
    Object.defineProperty(document, 'fonts', {
        configurable: true,
        value: { load }
    });
}

afterEach(() => {
    cleanup();

    if (originalFonts) {
        Object.defineProperty(document, 'fonts', originalFonts);
    } else {
        Reflect.deleteProperty(document, 'fonts');
    }
});

describe('Decorative brand initials', () => {
    it('renders readable fallback initials', () => {
        mockFonts(undefined);

        const { container } = render(<BrandInitials />);

        expect(screen.getByText('NPC')).toBeInTheDocument();

        expect(container.querySelector('.brand-initials-ornament')).not.toBeInTheDocument();
    });

    it('enables ornamentation after the font loads', async () => {
        mockFonts(vi.fn().mockResolvedValue([{ status: 'loaded' }]));

        const { container } = render(<BrandInitials />);

        await waitFor(() => {
            expect(container.querySelector('.brand-initials-ready')).toBeInTheDocument();
        });

        const ornament = screen.getByText('npc');

        expect(ornament).toHaveAttribute('aria-hidden', 'true');
    });

    it('retains the fallback if font loading fails', async () => {
        const load = vi.fn().mockRejectedValue(new Error('Font unavailable'));

        mockFonts(load);

        const { container } = render(<BrandInitials />);

        await waitFor(() => {
            expect(load).toHaveBeenCalled();
        });

        expect(screen.getByText('NPC')).toBeInTheDocument();

        expect(container.querySelector('.brand-initials-ornament')).not.toBeInTheDocument();
    });

    it('does not enable ornamentation without a matching font', async () => {
        const load = vi.fn().mockResolvedValue([]);

        mockFonts(load);

        const { container } = render(<BrandInitials />);

        await waitFor(() => {
            expect(load).toHaveBeenCalled();
        });

        expect(container.querySelector('.brand-initials-ornament')).not.toBeInTheDocument();
    });
});
