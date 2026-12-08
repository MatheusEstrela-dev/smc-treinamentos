// resources/js/components/organisms/AppTopBar.tsx
import { usePage } from '@inertiajs/react'
import { ThemeToggle } from '@/components/atoms/ThemeToggle'
import { NotifBell } from '@/components/molecules/NotifBell'
import { UserDropdown } from '@/components/molecules/UserDropdown'
import type { PageProps } from '@/types'
import type { ThemePreference } from '@/hooks/useTheme'

interface AppTopBarProps {
    preference: ThemePreference
    resolvedDark: boolean
    onCycleTheme: () => void
    onSetTheme: (p: ThemePreference) => void
}

export function AppTopBar({
    preference, resolvedDark, onCycleTheme, onSetTheme,
}: AppTopBarProps) {
    const { auth, flash } = (usePage<PageProps>().props ?? {}) as PageProps

    const hasNotif = !!(flash?.success || flash?.error || flash?.warning)
    const userName = auth?.user?.name ?? ''
    const userRole = auth?.user?.role ?? null

    return (
        <header className="flex h-14 flex-shrink-0 items-center gap-3 border-b border-shell-border bg-surface-top px-5">
            {/* Spacer */}
            <div className="flex-1" />

            {/* Actions */}
            <div className="flex items-center gap-2">
                <ThemeToggle preference={preference} onCycle={onCycleTheme} />
                <NotifBell hasNotification={hasNotif} />
                <UserDropdown
                    name={userName}
                    role={userRole}
                    preference={preference}
                    resolvedDark={resolvedDark}
                    onCycleTheme={onCycleTheme}
                    onSetTheme={onSetTheme}
                />
            </div>
        </header>
    )
}
