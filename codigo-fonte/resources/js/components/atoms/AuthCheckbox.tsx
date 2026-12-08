import { useOptimistic, useTransition } from 'react'

interface AuthCheckboxProps {
    id: string
    checked: boolean
    onChange: (value: boolean) => void
    label: string
}

export function AuthCheckbox({ id, checked, onChange, label }: AuthCheckboxProps) {
    const [, startTransition] = useTransition()
    const [optimisticChecked, setOptimisticChecked] = useOptimistic(checked)

    function handleToggle() {
        const next = !optimisticChecked
        setOptimisticChecked(next)
        startTransition(() => {
            onChange(next)
        })
    }

    function handleKeyDown(e: React.KeyboardEvent) {
        if (e.key === ' ') {
            e.preventDefault()
            handleToggle()
        }
    }

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Custom styled square checkbox */}
            <div
                role="checkbox"
                aria-checked={optimisticChecked}
                tabIndex={0}
                onClick={handleToggle}
                onKeyDown={handleKeyDown}
                style={{
                    width: 14,
                    height: 14,
                    flexShrink: 0,
                    cursor: 'pointer',
                    border: `1.5px solid ${optimisticChecked ? 'var(--amber)' : 'rgba(12,10,8,0.35)'}`,
                    background: optimisticChecked ? 'var(--amber)' : 'transparent',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {optimisticChecked && (
                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                        <path
                            d="M1 3L3 5L7 1"
                            stroke="var(--cream)"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                )}
            </div>

            {/* Hidden native checkbox for accessibility */}
            <input
                type="checkbox"
                id={id}
                checked={optimisticChecked}
                onChange={(e) => onChange(e.target.checked)}
                style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
            />

            <label
                htmlFor={id}
                style={{
                    fontSize: '0.63rem',
                    color: 'var(--muted)',
                    cursor: 'pointer',
                    letterSpacing: '0.07em',
                }}
            >
                {label}
            </label>
        </div>
    )
}
