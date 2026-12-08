// resources/js/components/molecules/NotifBell.tsx
import { Bell } from 'lucide-react'

interface NotifBellProps {
    hasNotification: boolean
}

export function NotifBell({ hasNotification }: NotifBellProps) {
    return (
        <button
            type="button"
            aria-label="Notificações"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-shell-border bg-white/5 text-text-muted transition-colors hover:bg-white/8 hover:text-text-primary"
        >
            <Bell size={15} strokeWidth={1.75} />
            {hasNotification && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand" />
            )}
        </button>
    )
}
