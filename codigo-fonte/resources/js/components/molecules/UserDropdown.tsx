// resources/js/components/molecules/UserDropdown.tsx
import { useState, useRef, useEffect } from 'react'
import { router } from '@inertiajs/react'
import { User, LogOut } from 'lucide-react'
import { ThemeToggle } from '@/components/atoms/ThemeToggle'
import { SettingsModal } from '@/components/organisms/SettingsModal'
import type { RoleSlug } from '@/types'
import type { ThemePreference } from '@/hooks/useTheme'

interface UserDropdownProps {
    name: string
    role: RoleSlug | null
    preference: ThemePreference
    resolvedDark: boolean
    onCycleTheme: () => void
    onSetTheme: (p: ThemePreference) => void
}

const ROLE_LABELS: Record<string, string> = {
    admin: 'Admin',
    gestor: 'Gestor',
    funcionario: 'Funcionário',
}

function initials(name: string): string {
    return name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
}

export function UserDropdown({ name, role, preference, resolvedDark, onCycleTheme, onSetTheme }: UserDropdownProps) {
    const [open, setOpen]             = useState(false)
    const [settingsOpen, setSettings] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    function handleLogout() {
        router.post('/logout')
    }

    function openSettings() {
        setOpen(false)
        setSettings(true)
    }

    return (
        <>
            <div ref={ref} className="relative">
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-label="Menu do usuário"
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/10 bg-gradient-to-br from-brand to-teal text-xs font-bold text-white"
                >
                    {initials(name)}
                </button>

                {open && (
                    <div className="absolute right-0 top-10 z-50 w-52 rounded-xl border border-shell-border bg-surface-top py-2 shadow-2xl">
                        {/* Header */}
                        <div className="border-b border-shell-border px-3.5 pb-2.5">
                            <p className="text-sm font-semibold text-text-primary">{name}</p>
                            {role && (
                                <span className="mt-1 inline-block rounded bg-teal-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal">
                                    {ROLE_LABELS[role] ?? role}
                                </span>
                            )}
                        </div>

                        {/* Items */}
                        <button
                            type="button"
                            onClick={openSettings}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[12.5px] text-text-muted transition-colors hover:bg-brand-muted hover:text-text-primary"
                        >
                            <User size={13} strokeWidth={1.75} className="flex-shrink-0" />
                            Meu Perfil
                        </button>
                        <div className="flex items-center gap-2.5 px-3.5 py-2 text-[12.5px] text-text-muted">
                            <span className="flex-1">Tema</span>
                            <ThemeToggle preference={preference} onCycle={onCycleTheme} />
                        </div>

                        <div className="my-1 border-t border-shell-border" />

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[12.5px] text-brand transition-colors hover:bg-brand-muted"
                        >
                            <LogOut size={13} strokeWidth={1.75} className="flex-shrink-0" />
                            Sair
                        </button>
                    </div>
                )}
            </div>

            {settingsOpen && (
                <SettingsModal
                    name={name}
                    preference={preference}
                    resolvedDark={resolvedDark}
                    onSetTheme={onSetTheme}
                    onClose={() => setSettings(false)}
                />
            )}
        </>
    )
}
