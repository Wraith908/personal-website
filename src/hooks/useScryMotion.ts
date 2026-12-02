import { useEffect, useState } from 'react';

const STORAGE_KEY = 'npcinator.beStill';
const MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function readPreference(): boolean {
    try {
        return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
}

function readSystemPreference(): boolean {
    return typeof window.matchMedia === 'function' && window.matchMedia(MOTION_QUERY).matches;
}

export function useScryMotion() {
    const [beStill, setBeStill] = useState(readPreference);
    const [systemReduced, setSystemReduced] = useState(readSystemPreference);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, String(beStill));
        } catch {
            // The preference remains available for this session.
        }
    }, [beStill]);

    useEffect(() => {
        if (typeof window.matchMedia !== 'function') return;

        const query = window.matchMedia(MOTION_QUERY);

        function updatePreference() {
            setSystemReduced(query.matches);
        }

        updatePreference();

        query.addEventListener('change', updatePreference);

        return () => {
            query.removeEventListener('change', updatePreference);
        };
    }, []);

    return {
        beStill,
        setBeStill,
        systemReduced,
        motionEnabled: !beStill && !systemReduced
    };
}
