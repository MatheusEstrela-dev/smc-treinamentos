// resources/js/components/molecules/SettingsSideNav.tsx
import { User, Bell, Palette, ShieldCheck, type LucideIcon } from 'lucide-react'

export type SettingsSection = 'perfil' | 'notificacoes' | 'aparencia' | 'seguranca'

interface NavItem {
    id: SettingsSection
    label: string
    icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
    { id: 'perfil',        label: 'Meu Perfil',     icon: User        },
    { id: 'notificacoes',  label: 'Notificações',   icon: Bell        },
    { id: 'aparencia',     label: 'Aparência',      icon: Palette     },
    { id: 'seguranca',     label: 'Segurança',      icon: ShieldCheck },
]

// Bronze palette (matches sidebar)
const S = {
    bg:         '#1A0D06',
    border:     'rgba(168, 64, 20, 0.15)',
    cream:      'rgba(255, 245, 238, 0.82)',
    muted:      'rgba(255, 245, 238, 0.35)',
    activeBg:   'rgba(168, 64, 20, 0.12)',
    activeBdr:  '#A84014',
    activeText: '#B86A48',
    hoverBg:    'rgba(168, 64, 20, 0.07)',
    hoverText:  'rgba(255, 245, 238, 0.65)',
} as const

interface SettingsSideNavProps {
    active: SettingsSection
    onChange: (section: SettingsSection) => void
}

export function SettingsSideNav({ active, onChange }: SettingsSideNavProps) {
    return (
        <div
            className="flex w-52 flex-shrink-0 flex-col py-5"
            style={{ background: S.bg, borderRight: `1px solid ${S.border}` }}
        >
            {/* Header */}
            <div className="mb-4 px-5">
                <p className="text-[13px] font-bold tracking-wide" style={{ color: S.cream }}>
                    Configurações
                </p>
                <p className="mt-0.5 text-[10px] tracking-wide" style={{ color: S.muted }}>
                    Centro de Preferências
                </p>
            </div>

            {/* Nav items */}
            <nav className="flex flex-1 flex-col gap-0.5 px-2">
                {NAV_ITEMS.map((item) => {
                    const isActive = item.id === active
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onChange(item.id)}
                            className="flex w-full items-center gap-2.5 rounded-lg border-l-2 px-3 py-2 text-[12.5px] transition-colors duration-150"
                            style={{
                                borderLeftColor: isActive ? S.activeBdr : 'transparent',
                                background:      isActive ? S.activeBg : 'transparent',
                                color:           isActive ? S.cream : S.muted,
                                fontWeight:      isActive ? 600 : 400,
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) {
                                    ;(e.currentTarget as HTMLElement).style.background = S.hoverBg
                                    ;(e.currentTarget as HTMLElement).style.color = S.hoverText
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) {
                                    ;(e.currentTarget as HTMLElement).style.background = 'transparent'
                                    ;(e.currentTarget as HTMLElement).style.color = S.muted
                                }
                            }}
                        >
                            <item.icon
                                size={14}
                                strokeWidth={isActive ? 2.2 : 1.6}
                                style={{ color: isActive ? S.activeText : 'inherit', flexShrink: 0 }}
                            />
                            <span className="truncate">{item.label}</span>
                        </button>
                    )
                })}
            </nav>
        </div>
    )
}
