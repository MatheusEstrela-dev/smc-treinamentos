import { useState, type ChangeEvent } from 'react'
import { SmdInput } from '@/components/atoms/SmdInput'
import type { IconType } from '@/components/atoms/SmdInput'

interface SmdFieldProps {
    id: string
    label: string
    icon: IconType
    type: string
    value: string
    onChange: (e: ChangeEvent<HTMLInputElement>) => void
    placeholder?: string
    autoComplete?: string
    error?: string
    animClass?: string
}

function EyeIcon({ open }: { open: boolean }) {
    return open ? (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    ) : (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    )
}

export function SmdField({
    id,
    label,
    icon,
    type,
    value,
    onChange,
    placeholder,
    autoComplete,
    error,
    animClass,
}: SmdFieldProps) {
    const isPassword = type === 'password'
    const [showPwd, setShowPwd] = useState(false)
    const wrapperClass = ['smd-fw', animClass, error ? 'smd-ferr' : ''].filter(Boolean).join(' ')

    return (
        <div className={wrapperClass}>
            <label className="smd-flabel" htmlFor={id}>
                {label}
            </label>
            <div style={{ position: 'relative' }}>
                <SmdInput
                    id={id}
                    icon={icon}
                    type={isPassword ? (showPwd ? 'text' : 'password') : type}
                    value={value}
                    onChange={onChange}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    hasError={!!error}
                    required
                    style={isPassword ? { paddingRight: '2.5rem' } : undefined}
                />
                {isPassword && (
                    <button
                        type="button"
                        aria-label={showPwd ? 'Ocultar senha' : 'Mostrar senha'}
                        onClick={() => setShowPwd((v) => !v)}
                        style={{
                            position: 'absolute',
                            right: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px',
                            color: 'rgba(255,245,238,0.40)',
                            lineHeight: 0,
                            transition: 'color 150ms',
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = 'rgba(255,245,238,0.80)' }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = 'rgba(255,245,238,0.40)' }}
                    >
                        <EyeIcon open={showPwd} />
                    </button>
                )}
            </div>
            {error && (
                <p className="smd-ferror">
                    <span>×</span> {error}
                </p>
            )}
        </div>
    )
}
