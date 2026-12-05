import { useId } from 'react';

import '../styles/reveal.css';

interface ScryRevealProps {
    onComplete: () => void;
    reverse?: boolean;
}

function createSpiralPaths() {
    const outer: string[] = [];
    const inner: string[] = [];
    const wisp: string[] = [];

    function point(radius: number, angle: number) {
        const x = 300 + radius * Math.cos(angle);
        const y = 300 + radius * Math.sin(angle);

        return `${x.toFixed(1)},${y.toFixed(1)}`;
    }

    for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        const angle = t * 5.8;
        const radius = 10 + 250 * t;
        const width = 5 + 65 * Math.pow(Math.sin(Math.PI * t), 0.7);

        outer.push(point(radius + width, angle));
        inner.push(point(radius - width * 0.55, angle));
        wisp.push(point(radius + width * 0.6, angle + 0.12));
    }

    return {
        arm: `M${outer.join('L')}L${inner.reverse().join('L')}Z`,
        wisp: `M${wisp.join('L')}`
    };
}

const paths = createSpiralPaths();
export default function ScryReveal({ onComplete, reverse = false }: ScryRevealProps) {
    const gradientId = useId();

    return (
        <div
            className={`scry-reveal${reverse ? ' scry-reverse' : ''}`}
            aria-hidden="true"
            onAnimationEnd={event => {
                if (event.target === event.currentTarget) {
                    onComplete();
                }
            }}
        >
            <div className="scry-haze" />

            <svg
                className="scry-spiral"
                viewBox="0 0 600 600"
                preserveAspectRatio="xMidYMid slice"
                focusable="false"
            >
                <defs>
                    <radialGradient id={gradientId}>
                        <stop offset="0" stopColor="#b1beac" />
                        <stop offset=".25" stopColor="#819789" />
                        <stop offset=".52" stopColor="#3e584c" />
                        <stop offset=".76" stopColor="#1b302c" />
                        <stop offset="1" stopColor="#718a7b" stopOpacity=".05" />
                    </radialGradient>
                </defs>

                {[0, 120, 240].map(rotation => (
                    <g key={rotation} transform={`rotate(${rotation} 300 300)`}>
                        <path d={paths.arm} fill={`url(#${gradientId})`} />

                        <path
                            d={paths.wisp}
                            fill="none"
                            stroke="#acb9a8"
                            strokeWidth="9"
                            strokeOpacity=".45"
                            strokeLinecap="round"
                        />
                    </g>
                ))}
            </svg>
        </div>
    );
}
