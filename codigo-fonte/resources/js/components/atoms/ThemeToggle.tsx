// resources/js/components/atoms/ThemeToggle.tsx
import { Sun, Moon, Monitor } from 'lucide-react'
import type { ThemePreference } from '@/hooks/useTheme'

interface ThemeToggleProps {
    preference: ThemePreference
    onCycle: () => void
}

const ICONS = {
    dark:   Moon,
    light:  Sun,
    system: Monitor,
} as const

const LABELS = {
    dark:   'Modo escuro — clique para sistema',
    light:  'Modo claro — clique para escuro',
    system: 'Seguindo sistema — clique para claro',
} as const

export function ThemeToggle({ preference, onCycle }: ThemeToggleProps) {
    const Icon = ICONS[preference]
    return (
        <button
            type="button"
            onClick={onCycle}
            aria-label={LABELS[preference]}
            title={LABELS[preference]}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-shell-border bg-white/5 text-text-muted transition-colors hover:bg-white/8 hover:text-text-primary"
        >
            <Icon size={15} strokeWidth={1.75} />
        </button>
    )
}
