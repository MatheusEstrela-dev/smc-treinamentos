import type { ReactNode } from 'react'

interface AuthButtonProps {
    children: ReactNode
    processing?: boolean
}

export function AuthButton({ children, processing }: AuthButtonProps) {
    return (
        <button type="submit" className="sbtn" disabled={processing}>
            {processing ? (
                <>
                    <svg
                        style={{ animation: 'spin 1s linear infinite', width: 13, height: 13, flexShrink: 0 }}
                        viewBox="0 0 24 24"
                        fill="none"
                    >
                        <circle
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeDasharray="28"
                            strokeDashoffset="8"
                        />
                    </svg>
                    Processando
                </>
            ) : (
                children
            )}
        </button>
    )
}
