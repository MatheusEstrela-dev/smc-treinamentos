// resources/js/components/molecules/PageHeader.tsx
import type { ReactNode } from 'react'

interface PageHeaderProps {
    title: string
    subtitle?: string
    actions?: ReactNode
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
    return (
        <div className="mb-6 flex items-start justify-between">
            <div>
                <h1 className="text-xl font-bold text-text-primary">{title}</h1>
                {subtitle && (
                    <p className="mt-1 text-xs text-text-muted" suppressHydrationWarning>{subtitle}</p>
                )}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
    )
}
