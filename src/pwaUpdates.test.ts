// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('PWA update service', () => {
    const register = vi.fn();
    const update = vi.fn();
    const postMessage = vi.fn();

    beforeEach(() => {
        vi.resetModules();
        vi.clearAllMocks();
        vi.useFakeTimers();

        vi.stubEnv('DEV', false);

        Object.defineProperty(navigator, 'serviceWorker', {
            configurable: true,
            value: Object.assign(new EventTarget(), {
                controller: {},
                register
            })
        });

        vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);

        update.mockResolvedValue(undefined);

        postMessage.mockImplementation(() => undefined);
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

        const worker = Object.assign(new EventTarget(), {
            state: 'installed',
            postMessage
        });

        const registration = Object.assign(new EventTarget(), {
            waiting: waiting ? worker : null,
            installing: null,
            update
        });

        register.mockResolvedValue(registration);

        service.initialisePWA();

        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();

        return {
            service,
            registration,
            worker
        };
    }

    it('initialises only once', async () => {
        const { service } = await setup();

        service.initialisePWA();

        expect(register).toHaveBeenCalledTimes(1);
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

        expect(postMessage).not.toHaveBeenCalled();
    });

    it('publishes update availability to subscribers', async () => {
        const { service, registration, worker } = await setup();

        const listener = vi.fn();

        const unsubscribe = service.subscribeToUpdates(listener);

        registration.waiting = worker;

        await service.checkForUpdates();

        expect(listener).toHaveBeenCalled();

        expect(service.getPWAState().available).toBe(true);

        unsubscribe();

        listener.mockClear();

        await service.checkForUpdates();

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

        update.mockRejectedValueOnce(new Error('Network failure'));

        await service.checkForUpdates(true);

        expect(service.getPWAState().message).toMatch(/Unable to check/);

        expect(service.getPWAState().checking).toBe(false);
    });

    it('does not activate while offline', async () => {
        const { service } = await setup(true);

        vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

        await service.applyAvailableUpdate();

        expect(postMessage).not.toHaveBeenCalled();
    });

    it('prevents duplicate activation requests', async () => {
        const { service } = await setup(true);

        await service.applyAvailableUpdate();
        await service.applyAvailableUpdate();

        expect(postMessage).toHaveBeenCalledTimes(1);

        expect(postMessage).toHaveBeenCalledWith({
            type: 'SKIP_WAITING'
        });

        expect(service.getPWAState().applying).toBe(true);
    });

    it('reports activation failure', async () => {
        const { service } = await setup(true);

        postMessage.mockImplementationOnce(() => {
            throw new Error('Activation failure');
        });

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

    it('clears stale update availability', async () => {
        const { service, registration } = await setup(true);

        registration.waiting = null;

        await service.checkForUpdates();

        expect(service.getPWAState().available).toBe(false);
    });

    it('does not clear activation errors when checking', async () => {
        const { service } = await setup(true);

        await service.applyAvailableUpdate();

        vi.advanceTimersByTime(15000);

        await service.checkForUpdates(true);

        expect(service.getPWAState().error).toMatch(/has not completed/);
    });

    it('ignores controller changes without requested activation', async () => {
        const { service } = await setup();

        navigator.serviceWorker.dispatchEvent(new Event('controllerchange'));

        expect(service.getPWAState().applying).toBe(false);

        expect(service.getPWAState().message).not.toMatch(/Reloading/);
    });
});
