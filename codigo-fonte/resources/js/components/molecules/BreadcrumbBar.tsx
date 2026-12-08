// resources/js/components/molecules/BreadcrumbBar.tsx
import { Link, router } from '@inertiajs/react'
import { Home, ChevronRight, ArrowLeft } from 'lucide-react'

export interface BreadcrumbItem {
    label: string
    href?: string
}

interface BreadcrumbBarProps {
    breadcrumbs: BreadcrumbItem[]
}

export function BreadcrumbBar({ breadcrumbs }: BreadcrumbBarProps) {
    const hasParent = breadcrumbs.length > 1

    return (
        <nav
            aria-label="Breadcrumb"
            className="flex h-10 flex-shrink-0 items-center gap-1.5 border-b border-shell-border bg-surface-top px-5"
        >
            {/* Voltar pill — só quando tem pai com href navegável */}
            {hasParent && breadcrumbs[breadcrumbs.length - 2].href && (
                <>
                    <button
                        type="button"
                        onClick={() => {
                            const href = breadcrumbs[breadcrumbs.length - 2].href
                            if (href) router.visit(href)
                        }}
                        className="flex h-6 items-center gap-1.5 rounded-md border border-shell-border bg-surface-mid px-2.5 text-[11px] font-semibold text-text-muted transition-colors hover:border-brand hover:text-brand"
                    >
                        <ArrowLeft size={11} strokeWidth={2} />
                        Voltar
                    </button>
                    <ChevronRight size={12} className="text-text-muted opacity-30" aria-hidden="true" />
                </>
            )}

            {/* Home pill */}
            <Link
                href="/dashboard"
                aria-label="Início"
                className="flex h-6 items-center rounded-md border border-shell-border bg-surface-mid px-2 text-text-muted transition-colors hover:border-brand hover:text-brand"
            >
                <Home size={12} strokeWidth={1.75} />
            </Link>

            {/* Itens do breadcrumb */}
            {breadcrumbs.map((item, index) => (
                <span key={index} className="flex items-center gap-1.5">
                    <ChevronRight size={12} className="text-text-muted opacity-30" aria-hidden="true" />
                    {item.href ? (
                        <Link
                            href={item.href}
                            className="flex h-6 items-center rounded-md border border-shell-border bg-surface-mid px-2.5 text-[11px] text-text-muted transition-colors hover:border-brand hover:text-brand"
                        >
                            {item.label}
                        </Link>
                    ) : (
                        <span
                            className="flex h-6 items-center rounded-md border border-brand/40 bg-brand/10 px-2.5 text-[11px] font-semibold text-brand"
                            aria-current="page"
                        >
                            {item.label}
                        </span>
                    )}
                </span>
            ))}
        </nav>
    )
}
