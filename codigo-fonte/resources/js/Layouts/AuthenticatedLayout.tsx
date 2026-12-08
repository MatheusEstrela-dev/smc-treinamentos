// resources/js/Layouts/AuthenticatedLayout.tsx
import { useState, type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AppSidebar } from '@/components/organisms/AppSidebar'
import { AppTopBar } from '@/components/organisms/AppTopBar'
import { BreadcrumbBar, type BreadcrumbItem } from '@/components/molecules/BreadcrumbBar'
import { useTheme } from '@/hooks/useTheme'
import type { PageProps } from '@/types'

interface AuthenticatedLayoutProps {
    children: ReactNode
    title: string
    breadcrumbs?: BreadcrumbItem[]
}

function FlashMessages() {
    const { flash } = usePage<PageProps>().props
    if (!flash?.success && !flash?.error && !flash?.warning) return null

    return (
        <div className="px-6 pt-4">
            {flash.success && (
                <div className="mb-3 rounded-lg border border-teal/30 bg-teal-muted px-4 py-3 text-sm text-teal">
                    {flash.success}
                </div>
            )}
            {flash.error && (
                <div className="mb-3 rounded-lg border border-brand/30 bg-brand-muted px-4 py-3 text-sm text-brand">
                    {flash.error}
                </div>
            )}
            {flash.warning && (
                <div className="mb-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-400">
                    {flash.warning}
                </div>
            )}
        </div>
    )
}

export default function AuthenticatedLayout({ children, title, breadcrumbs }: AuthenticatedLayoutProps) {
    // auth pode ser undefined no contexto SSR antes do JWT middleware resolver
    const { auth } = (usePage<PageProps>().props ?? {}) as PageProps

    const [collapsed, setCollapsed] = useState(
        () => typeof window !== 'undefined' ? localStorage.getItem('smc:sidebar') === 'collapsed' : false
    )
    const toggleCollapse = () =>
        setCollapsed((prev) => {
            const next = !prev
            if (typeof window !== 'undefined') {
                localStorage.setItem('smc:sidebar', next ? 'collapsed' : 'expanded')
            }
            return next
        })

    const { preference, setPreference, cyclePreference, resolvedDark } = useTheme()

    // title is kept for compatibility with <Head title> usage in pages
    void title

    return (
        <div className="relative flex h-screen overflow-hidden bg-surface-mid">
            <AppSidebar role={auth?.user?.roles?.[0] ?? null} collapsed={collapsed} resolvedDark={resolvedDark} />

            {/* Floating seam toggle — sits exactly on the sidebar/content boundary */}
            <button
                type="button"
                onClick={toggleCollapse}
                aria-label="Alternar sidebar"
                className="absolute z-50 flex h-[22px] w-[22px] items-center justify-center rounded-full border border-brand/50 bg-surface-top text-brand shadow-md transition-[left] duration-200 hover:bg-brand hover:text-white"
                style={{
                    left:      collapsed ? '52px' : '220px',
                    top:       '36px',
                    transform: 'translateX(-50%) translateY(-50%)',
                }}
            >
                {collapsed
                    ? <ChevronRight size={11} strokeWidth={2.5} />
                    : <ChevronLeft  size={11} strokeWidth={2.5} />
                }
            </button>

            <div className="flex flex-1 flex-col overflow-hidden">
                <AppTopBar
                    preference={preference}
                    resolvedDark={resolvedDark}
                    onCycleTheme={cyclePreference}
                    onSetTheme={setPreference}
                />
                {breadcrumbs && <BreadcrumbBar breadcrumbs={breadcrumbs} />}
                <FlashMessages />
                <main className="flex-1 overflow-y-auto p-6">{children}</main>
            </div>
        </div>
    )
}
