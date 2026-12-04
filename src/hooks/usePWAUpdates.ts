import { useSyncExternalStore } from 'react';

import { subscribeToUpdates, getPWAState } from '../pwaUpdates';

export function usePWAUpdates() {
    return useSyncExternalStore(subscribeToUpdates, getPWAState);
}
