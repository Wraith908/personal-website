// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mocks = vi.hoisted(() => ({
    registerSW: vi.fn(),
    updateSW: vi.fn(),
    update: vi.fn()
}));

vi.mock('virtual:pwa-register', () => ({
    registerSW: mocks.registerSW
}));

describe('PWA update service', () => {
    beforeEach(() => {
        vi.resetModules();
        vi.clearAllMocks();
        vi.useFakeTimers();

        vi.stubEnv('DEV', false);

        Object.defineProperty(navigator, 'serviceWorker', {
            configurable: true,
            value: Object.assign(new EventTarget(), {
                controller: {}
            })
        });

        vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);

        mocks.updateSW.mockResolvedValue(undefined);
        mocks.update.mockResolvedValue(undefined);

        mocks.registerSW.mockReturnValue(mocks.updateSW);
    });

    afterEach(() => {
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.restoreAllMocks();
        vi.unstubAllEnvs();

        Reflect.deleteProperty(navigator, 'serviceWorker');
    });

    async function setup(waiting = false) {
        const service = await import('./pwaUpdates');

        const registration = Object.assign(new EventTarget(), {
            waiting: waiting ? {} : null,
            installing: null,
            update: mocks.update
        });

        service.initialisePWA();

        const options = mocks.registerSW.mock.calls[0][0];

        options.onRegisteredSW('/sw.js', registration);

        await Promise.resolve();

        return {
            service,
            options,
            registration
        };
    }

    it('initialises only once', async () => {
        const { service } = await setup();

        service.initialisePWA();

        expect(mocks.registerSW).toHaveBeenCalledTimes(1);
    });

    it('detects an existing waiting worker', async () => {
        const { service } = await setup(true);

        expect(service.getPWAState().available).toBe(true);
    });
    it('does not mistake first installation for an update', async () => {
        Object.defineProperty(navigator.serviceWorker, 'controller', {
            configurable: true,
            value: null
        });

        const { service } = await setup(true);

        expect(service.getPWAState().available).toBe(false);
        expect(service.getPWAState().applying).toBe(false);
        expect(mocks.updateSW).not.toHaveBeenCalled();
    });
    it('publishes update availability to subscribers', async () => {
        const { service, options } = await setup();

        const listener = vi.fn();

        const unsubscribe = service.subscribeToUpdates(listener);

        options.onNeedRefresh();

        expect(listener).toHaveBeenCalled();

        expect(service.getPWAState().available).toBe(true);

        unsubscribe();

        listener.mockClear();

        options.onNeedRefresh();

        expect(listener).not.toHaveBeenCalled();
    });

    it('reports a completed manual check', async () => {
        const { service } = await setup();

        await service.checkForUpdates(true);

        expect(service.getPWAState().message).toBe('No new update was found.');

        expect(service.getPWAState().checking).toBe(false);
    });

    it('reports a failed manual check', async () => {
        const { service } = await setup();

        mocks.update.mockRejectedValueOnce(new Error('Network failure'));

        await service.checkForUpdates(true);

        expect(service.getPWAState().message).toMatch(/Unable to check/);

        expect(service.getPWAState().checking).toBe(false);
    });

    it('does not activate while offline', async () => {
        const { service } = await setup(true);

        vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

        await service.applyAvailableUpdate();

        expect(mocks.updateSW).not.toHaveBeenCalled();
    });

    it('prevents duplicate activation requests', async () => {
        const { service } = await setup(true);

        await service.applyAvailableUpdate();
        await service.applyAvailableUpdate();

        expect(mocks.updateSW).toHaveBeenCalledTimes(1);

        expect(service.getPWAState().applying).toBe(true);
    });

    it('reports activation rejection', async () => {
        const { service } = await setup(true);

        mocks.updateSW.mockRejectedValueOnce(new Error('Activation failure'));

        await service.applyAvailableUpdate();

        expect(service.getPWAState().applying).toBe(false);

        expect(service.getPWAState().error).toMatch(/Unable to install/);
    });

    it('recovers from an activation timeout', async () => {
        const { service } = await setup(true);

        await service.applyAvailableUpdate();

        vi.advanceTimersByTime(15000);

        expect(service.getPWAState().applying).toBe(false);

        expect(service.getPWAState().error).toMatch(/has not completed/);
    });
});
