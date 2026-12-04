// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    DIAGNOSTICS_KEY,
    clearDiagnostics,
    formatDiagnostics,
    readDiagnostics,
    recordDiagnostic
} from './diagnostics';

describe('Persistent diagnostics', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        localStorage.clear();
    });

    it('returns an empty history when no events exist', () => {
        expect(readDiagnostics()).toEqual([]);
    });

    it('records event metadata and diagnostic details', () => {
        recordDiagnostic('collection-save', {
            cards: 5,
            success: true
        });

        const history = readDiagnostics();

        expect(history).toHaveLength(1);

        expect(history[0]).toMatchObject({
            event: 'collection-save',
            details: {
                cards: 5,
                success: true
            }
        });

        expect(history[0].timestamp).toBeTruthy();
        expect(history[0].build).toBeTruthy();
        expect(history[0].page).toBeTruthy();
    });

    it('preserves chronological insertion order', () => {
        recordDiagnostic('first');
        recordDiagnostic('second');

        expect(readDiagnostics().map(entry => entry.event)).toEqual(['first', 'second']);
    });

    it('uses the same page identifier within a page instance', () => {
        recordDiagnostic('first');
        recordDiagnostic('second');

        const history = readDiagnostics();

        expect(history[0].page).toBe(history[1].page);
    });

    it('retains only the latest 100 events', () => {
        for (let index = 0; index < 110; index++) {
            recordDiagnostic('event', {
                index
            });
        }

        const history = readDiagnostics();

        expect(history).toHaveLength(100);

        expect(history[0].details.index).toBe(10);

        expect(history[99].details.index).toBe(109);
    });

    it('recovers from malformed diagnostic history', () => {
        localStorage.setItem(DIAGNOSTICS_KEY, '{invalid');

        expect(readDiagnostics()).toEqual([]);

        recordDiagnostic('recovered');

        expect(readDiagnostics()).toHaveLength(1);
    });

    it('ignores invalid entries in stored history', () => {
        localStorage.setItem(DIAGNOSTICS_KEY, JSON.stringify([null, 5, {}, 'invalid']));

        expect(readDiagnostics()).toEqual([]);
    });

    it('does not throw when reading storage fails', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        expect(readDiagnostics()).toEqual([]);

        expect(() => {
            recordDiagnostic('test');
        }).not.toThrow();
    });

    it('does not throw when writing storage fails', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage full');
        });

        expect(() => {
            recordDiagnostic('test');
        }).not.toThrow();
    });

    it('formats diagnostic history as readable text', () => {
        recordDiagnostic('collection-save', {
            cards: 5,
            success: true
        });

        const output = formatDiagnostics();

        expect(output).toContain('collection-save');
        expect(output).toContain('cards=5');
        expect(output).toContain('success=true');
    });

    it('clears diagnostics without clearing collection data', () => {
        sessionStorage.setItem('npcinator.collection', 'collection-data');

        recordDiagnostic('test');

        expect(clearDiagnostics()).toBe(true);

        expect(readDiagnostics()).toEqual([]);

        expect(sessionStorage.getItem('npcinator.collection')).toBe('collection-data');

        sessionStorage.removeItem('npcinator.collection');
    });

    it('reports failure when clearing diagnostics fails', () => {
        vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
            throw new Error('Storage unavailable');
        });

        expect(clearDiagnostics()).toBe(false);
    });
});
