import type { ChangeEvent } from 'react'
import { AuthInput } from '@/components/atoms/AuthInput'

interface AuthFieldProps {
    id: string
    label: string
    number: string
    type: string
    value: string
    onChange: (e: ChangeEvent<HTMLInputElement>) => void
    placeholder?: string
    autoComplete?: string
    error?: string
    animClass?: string
}

export function AuthField({
    id,
    label,
    number,
    type,
    value,
    onChange,
    placeholder,
    autoComplete,
    error,
    animClass,
}: AuthFieldProps) {
    const wrapperClass = ['fw', animClass, error ? 'ferr' : '']
        .filter(Boolean)
        .join(' ')

    return (
        <div className={wrapperClass}>
            <span className="fnum">{number}</span>
            <label className="flabel" htmlFor={id}>
                {label}
                <span className="flabel-line" />
            </label>
            <AuthInput
                id={id}
                type={type}
                value={value}
                onChange={onChange}
                autoComplete={autoComplete}
                placeholder={placeholder}
                hasError={!!error}
                required
            />
            <div className="fline" />
            {error && (
                <p className="ferror">
                    <span>×</span> {error}
                </p>
            )}
        </div>
    )
}
