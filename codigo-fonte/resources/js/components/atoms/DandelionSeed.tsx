interface DandelionSeedProps {
    size: number
    top: string
    left: string
    delay: number
    duration: number
    opacity: number
}

export function DandelionSeed({ size, top, left, delay, duration, opacity }: DandelionSeedProps) {
    return (
        <div
            style={{
                position: 'absolute',
                top,
                left,
                pointerEvents: 'none',
                userSelect: 'none',
                color: 'var(--s-cream)',
                animation: `wind-drift ${duration}s ease-in-out ${delay}s infinite`,
                '--seed-opacity': opacity,
            } as React.CSSProperties}
        >
            <svg
                viewBox="0 0 40 60"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ width: size, height: size * 1.5, display: 'block' }}
            >
                {/* Stem */}
                <line x1="20" y1="58" x2="20" y2="40" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
                {/* Seed body */}
                <circle cx="20" cy="40" r="2.2" fill="currentColor" />
                {/* Pappus filaments */}
                <line x1="20" y1="40" x2="5"  y2="34" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                <line x1="20" y1="40" x2="7"  y2="31" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                <line x1="20" y1="40" x2="10" y2="28" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                <line x1="20" y1="40" x2="13" y2="26" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                <line x1="20" y1="40" x2="17" y2="24" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                <line x1="20" y1="40" x2="21" y2="24" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                <line x1="20" y1="40" x2="26" y2="25" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                <line x1="20" y1="40" x2="29" y2="27" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                <line x1="20" y1="40" x2="32" y2="30" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
                {/* Pappus tips */}
                <circle cx="5"  cy="34" r="1.8" fill="currentColor" />
                <circle cx="7"  cy="31" r="1.8" fill="currentColor" />
                <circle cx="10" cy="28" r="1.8" fill="currentColor" />
                <circle cx="13" cy="26" r="1.8" fill="currentColor" />
                <circle cx="17" cy="24" r="1.8" fill="currentColor" />
                <circle cx="21" cy="24" r="1.8" fill="currentColor" />
                <circle cx="26" cy="25" r="1.8" fill="currentColor" />
                <circle cx="29" cy="27" r="1.8" fill="currentColor" />
                <circle cx="32" cy="30" r="1.8" fill="currentColor" />
            </svg>
        </div>
    )
}
