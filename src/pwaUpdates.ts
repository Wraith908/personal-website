import { initialiseDiagnostics, recordDiagnostic } from './services/diagnostics';

export interface PWAState {
    supported: boolean;
    ready: boolean;
    online: boolean;
    available: boolean;
    checking: boolean;
    applying: boolean;
    message: string;
    error: string;
}

type Listener = () => void;

let state: PWAState = {
    supported: 'serviceWorker' in navigator && !import.meta.env.DEV,
    ready: false,
    online: navigator.onLine,
    available: false,
    checking: false,
    applying: false,
    message: '',
    error: ''
};

let registration: ServiceWorkerRegistration | null = null;

let initialised = false;

let activationTimer: number | undefined;

let activatingWorker: ServiceWorker | null = null;

let reloading = false;

const listeners = new Set<Listener>();

function setState(changes: Partial<PWAState>) {
    state = {
        ...state,
        ...changes
    };

    listeners.forEach(listener => listener());
}

export function getPWAState(): PWAState {
    return state;
}

export function subscribeToUpdates(listener: Listener) {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

function detectWaitingWorker() {
    if (state.applying) return;

    const available = Boolean(navigator.serviceWorker.controller && registration?.waiting);
    if (available) {
        if (!state.available) {
            recordDiagnostic('update-available');
        }

        setState({
            available: true,
            message: 'An update is available.'
        });
    } else if (state.available) {
        recordDiagnostic('update-no-longer-waiting');

        setState({
            available: false,
            message: ''
        });
    }
}

export async function checkForUpdates(manual = false) {
    if (state.checking || state.applying) return;

    if (!state.supported || !registration) {
        if (manual) {
            recordDiagnostic('update-check', {
                manual
            });
            setState({
                message: 'Application updates are not available in this session.'
            });
        }

        return;
    }

    if (!navigator.onLine) {
        if (manual) {
            setState({
                message: 'You are offline. Updates will be checked when you reconnect.'
            });
        }

        return;
    }

    setState({
        checking: true,
        message: manual ? 'Checking for updates…' : state.message
    });

    try {
        detectWaitingWorker();

        await registration.update();

        detectWaitingWorker();

        if (manual && !state.available && !state.applying) {
            setState({
                message: registration.installing
                    ? 'An application update is being prepared.'
                    : 'No new update was found.'
            });
        }
    } catch (error) {
        console.warn('PWA update check failed:', error);
        recordDiagnostic('update-check-failed');
        if (manual) {
            setState({
                message: 'Unable to check for updates. Please try again later.'
            });
        }
    } finally {
        setState({
            checking: false
        });
    }
}

function activationFailed(message: string) {
    recordDiagnostic('activation-failed', {
        reason: message
    });
    window.clearTimeout(activationTimer);

    activatingWorker = null;

    setState({
        applying: false,
        error: message
    });

    detectWaitingWorker();
}

export async function applyAvailableUpdate() {
    const worker = registration?.waiting;

    if (!state.available || !navigator.onLine || state.applying || !worker || reloading) {
        return;
    }
    recordDiagnostic('activation-requested', {
        workerState: worker.state
    });
    activatingWorker = worker;

    setState({
        applying: true,
        error: '',
        message: 'Installing application update…'
    });

    activationTimer = window.setTimeout(() => {
        activationFailed(
            'The update has not completed. ' + 'Try again or refresh when convenient.'
        );
    }, 15000);

    try {
        worker.postMessage({
            type: 'SKIP_WAITING'
        });
        recordDiagnostic('activation-message-sent');
    } catch (error) {
        console.warn('PWA update activation failed:', error);

        activationFailed('Unable to install the update. Please try again.');
    }
}

function observeInstallingWorker() {
    const worker = registration?.installing;

    if (!worker) return;

    worker.addEventListener('statechange', () => {
        recordDiagnostic('worker-state-change', {
            state: worker.state
        });
        if (worker.state === 'installed') {
            detectWaitingWorker();
        }
    });
}

export function initialisePWA() {
    if (initialised || !state.supported) return;

    initialised = true;
    initialiseDiagnostics();

    recordDiagnostic('pwa-initialised', {
        online: navigator.onLine,
        controlled: Boolean(navigator.serviceWorker.controller)
    });

    window.addEventListener('online', () => {
        recordDiagnostic('network-online');
        setState({
            online: true
        });

        void checkForUpdates();
    });

    window.addEventListener('offline', () => {
        recordDiagnostic('network-offline');
        setState({
            online: false
        });
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
        recordDiagnostic('controller-change', {
            applying: state.applying,
            reloading,
            expectedWorker:
                activatingWorker !== null &&
                navigator.serviceWorker.controller === activatingWorker,
            controlled: Boolean(navigator.serviceWorker.controller)
        });
        if (
            !state.applying ||
            reloading ||
            navigator.serviceWorker.controller !== activatingWorker
        ) {
            detectWaitingWorker();

            return;
        }

        reloading = true;

        window.clearTimeout(activationTimer);

        setState({
            message: 'Update installed. Reloading…'
        });
        recordDiagnostic('reload-requested', {
            reason: 'update-activated'
        });
        window.location.reload();
    });

    void navigator.serviceWorker
        .register(`${import.meta.env.BASE_URL}sw.js`, {
            type: 'classic',
            scope: import.meta.env.BASE_URL
        })
        .then(registered => {
            registration = registered;
            recordDiagnostic('worker-registered', {
                active: registered.active?.state ?? null,
                waiting: registered.waiting?.state ?? null,
                installing: registered.installing?.state ?? null
            });
            setState({
                ready: true
            });

            registered.addEventListener('updatefound', observeInstallingWorker);

            observeInstallingWorker();

            detectWaitingWorker();

            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) {
                    detectWaitingWorker();

                    void checkForUpdates();
                }
            });

            window.setInterval(
                () => {
                    void checkForUpdates();
                },
                60 * 60 * 1000
            );

            void checkForUpdates();
        })
        .catch(error => {
            console.error('PWA registration failed:', error);
            recordDiagnostic('worker-registration-failed');
            setState({
                ready: false,
                message: 'Offline application support could not be initialised.'
            });
        });
}
