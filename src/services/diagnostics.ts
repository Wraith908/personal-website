export const DIAGNOSTICS_KEY = 'npcinator.diagnostics';

const MAX_EVENTS = 100;

type DiagnosticValue = string | number | boolean | null;

type DiagnosticDetails = Record<string, DiagnosticValue>;

export interface DiagnosticEvent {
    timestamp: string;
    build: string;
    page: string;
    event: string;
    details: DiagnosticDetails;
}

const pageId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);

let initialised = false;

function isDiagnosticEvent(value: unknown): value is DiagnosticEvent {
    if (!value || typeof value !== 'object') {
        return false;
    }

    const entry = value as DiagnosticEvent;

    return (
        typeof entry.timestamp === 'string' &&
        typeof entry.build === 'string' &&
        typeof entry.page === 'string' &&
        typeof entry.event === 'string' &&
        entry.details !== null &&
        typeof entry.details === 'object' &&
        !Array.isArray(entry.details) &&
        Object.values(entry.details).every(
            detail =>
                detail === null ||
                typeof detail === 'string' ||
                typeof detail === 'number' ||
                typeof detail === 'boolean'
        )
    );
}

export function readDiagnostics(): DiagnosticEvent[] {
    try {
        const raw = window.localStorage.getItem(DIAGNOSTICS_KEY);

        if (!raw) return [];

        const parsed: unknown = JSON.parse(raw);

        if (!Array.isArray(parsed)) return [];

        return parsed.filter(isDiagnosticEvent).slice(-MAX_EVENTS);
    } catch {
        return [];
    }
}

export function recordDiagnostic(event: string, details: DiagnosticDetails = {}): void {
    try {
        const entry: DiagnosticEvent = {
            timestamp: new Date().toISOString(),
            build: typeof __BUILD_ID__ === 'undefined' ? 'development' : __BUILD_ID__,
            page: pageId,
            event,
            details
        };

        const history = [...readDiagnostics(), entry].slice(-MAX_EVENTS);

        window.localStorage.setItem(DIAGNOSTICS_KEY, JSON.stringify(history));
    } catch {
        // Diagnostics must never interrupt application behaviour.
    }
}

export function clearDiagnostics(): boolean {
    try {
        window.localStorage.removeItem(DIAGNOSTICS_KEY);

        return true;
    } catch {
        return false;
    }
}

export function formatDiagnostics(): string {
    const history = readDiagnostics();

    if (history.length === 0) {
        return 'No diagnostic events recorded.';
    }

    return history
        .map(entry => {
            const details = Object.entries(entry.details)
                .map(([key, value]) => `${key}=${value}`)
                .join(', ');

            return (
                `${entry.timestamp} | ` +
                `${entry.build} | ` +
                `${entry.page} | ` +
                entry.event +
                (details ? ` | ${details}` : '')
            );
        })
        .join('\n');
}

export function initialiseDiagnostics(): void {
    if (initialised) return;

    initialised = true;

    const navigation = performance.getEntriesByType('navigation')[0] as
        PerformanceNavigationTiming | undefined;

    recordDiagnostic('page-start', {
        navigation: navigation?.type ?? 'unknown',
        online: navigator.onLine,
        visibility: document.visibilityState,
        controlled: Boolean(navigator.serviceWorker?.controller)
    });

    document.addEventListener('visibilitychange', () => {
        recordDiagnostic('visibility-change', {
            visibility: document.visibilityState
        });
    });

    window.addEventListener('pagehide', event => {
        recordDiagnostic('page-hide', {
            persisted: event.persisted
        });
    });

    window.addEventListener('pageshow', event => {
        recordDiagnostic('page-show', {
            persisted: event.persisted
        });
    });
}
