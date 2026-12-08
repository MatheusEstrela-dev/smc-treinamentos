import type { ComponentProps, ReactElement, Ref } from 'react'

export type IconType = 'user' | 'lock' | 'email'

interface SmdInputProps extends ComponentProps<'input'> {
    icon: IconType
    hasError?: boolean
    ref?: Ref<HTMLInputElement>
}

function UserIcon() {
    return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
        </svg>
    )
}

function LockIcon() {
    return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
    )
}

function EmailIcon() {
    return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
        </svg>
    )
}

const ICONS: Record<IconType, () => ReactElement> = {
    user: UserIcon,
    lock: LockIcon,
    email: EmailIcon,
}

export function SmdInput({ icon, hasError, className, ref, ...props }: SmdInputProps) {
    const Icon = ICONS[icon]
    const wrapClass = ['smd-input-wrap', hasError ? 'smd-err-wrap' : ''].filter(Boolean).join(' ')

    return (
        <div className={wrapClass}>
            <div className="smd-input-icon">
                <Icon />
            </div>
            <input
                ref={ref}
                className={['smd-finput', className ?? ''].filter(Boolean).join(' ')}
                {...props}
            />
        </div>
    )
}
