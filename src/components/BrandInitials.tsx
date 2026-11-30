import { useEffect, useState } from 'react';

export default function BrandInitials() {
    const [fontReady, setFontReady] = useState(false);

    useEffect(() => {
        if (!document.fonts?.load) return;

        let active = true;

        document.fonts
            .load('400 1em "Romantique Initials"', 'NPCnpc')
            .then(fonts => {
                if (active && fonts.length > 0 && fonts.every(font => font.status === 'loaded')) {
                    setFontReady(true);
                }
            })
            .catch(() => {
                // Decorative font unavailable.
                // Retain the readable fallback.
            });

        return () => {
            active = false;
        };
    }, []);

    return (
        <span className={fontReady ? 'brand-initials brand-initials-ready' : 'brand-initials'}>
            <span className="brand-initials-letters">NPC</span>

            {fontReady && (
                <span className="brand-initials-ornament" aria-hidden="true">
                    npc
                </span>
            )}
        </span>
    );
}
