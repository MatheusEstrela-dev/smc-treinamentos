// resources/js/components/organisms/AppSidebar.tsx
import { Link, usePage } from '@inertiajs/react'
import { router } from '@inertiajs/react'
import { useState, useEffect } from 'react'
const denteLogo = '/dente.png'
import {
    Gauge,
    UsersRound,
    History,
    UserCog,
    Layers,
    LogOut,
    FileEdit, // <-- Ícone adicionado para Lançamentos
    type LucideIcon,
} from 'lucide-react'
import type { RoleSlug } from '@/types'

// ─── Bronze palette ───────────────────────────────────────────────────────────
const S = {
    bg:         'linear-gradient(160deg, #140802 0%, #2E1408 42%, #4A2210 72%, #351509 100%)',
    border:     'rgba(168, 64, 20, 0.18)',
    logoBorder: 'rgba(168, 64, 20, 0.18)',
    cream:      'rgba(255, 245, 238, 0.92)',
    muted:      'rgba(255, 245, 238, 0.32)',
    sectionLbl: 'rgba(255, 245, 238, 0.22)',
    hoverBg:    'rgba(168, 64, 20, 0.06)',
    hoverText:  'rgba(255, 245, 238, 0.70)',
    footerBdr:  'rgba(168, 64, 20, 0.15)',
    activeText: '#B86A48',
} as const

// Cor do fundo do conteúdo principal (dark mode) — usada no efeito de canto côncavo
// Deve bater com --color-surface-mid do app.css
const CONTENT_BG = 'var(--color-surface-mid)'

interface AppSidebarProps {
    role: RoleSlug | null
    collapsed: boolean
    resolvedDark: boolean
}

interface NavItem {
    label: string
    icon: LucideIcon
    href: string
    roles: string[] // Ajustado para aceitar qualquer string de perfil
}

// ─── AQUI ESTÃO OS BOTÕES CORRIGIDOS ──────────────────────────────────────────
const NAV_ITEMS: NavItem[] = [
    { label: 'Lançamentos',        icon: FileEdit,   href: '/lancamentos', roles: ['admin', 'gestor', 'funcionario', 'colaborador'] },
    { label: 'Histórico',          icon: History,    href: '/historico',   roles: ['admin', 'gestor', 'funcionario', 'colaborador'] },
    { label: 'Dashboard',          icon: Gauge,      href: '/dashboard',   roles: ['admin', 'gestor'] },
    { label: 'Gestão de Usuários', icon: UsersRound, href: '/usuarios',    roles: ['admin'] },
    { label: 'Cadastro de Gestor', icon: UserCog,    href: '/gestores',    roles: ['admin'] },
    { label: 'Categorias',         icon: Layers,     href: '/categorias',  roles: ['admin'] },
]

const SECTIONS = [
    { label: 'Principal', items: ['Lançamentos', 'Dashboard'] },
    { label: 'Gestão',    items: ['Gestão de Usuários', 'Histórico', 'Cadastro de Gestor', 'Categorias'] },
]

// ─── NavLink com efeito bounce ────────────────────────────────────────────────

interface NavLinkProps {
    item: NavItem
    active: boolean
    collapsed: boolean
    resolvedDark: boolean
}

function NavLink({ item, active, collapsed, resolvedDark }: NavLinkProps) {
    if (collapsed) {
        // Modo colapsado: ícone simples com indicador pontual
        return (
            <div className="relative flex justify-center">
                <Link
                    href={item.href}
                    title={item.label}
                    className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-150"
                    style={{
                        background: active ? CONTENT_BG : 'transparent',
                        color: active ? S.activeText : S.muted,
                    }}
                    onMouseEnter={(e) => {
                        if (!active) {
                            (e.currentTarget as HTMLElement).style.background = S.hoverBg
                            ;(e.currentTarget as HTMLElement).style.color = S.hoverText
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (!active) {
                            (e.currentTarget as HTMLElement).style.background = 'transparent'
                            ;(e.currentTarget as HTMLElement).style.color = S.muted
                        }
                    }}
                >
                    <item.icon size={16} strokeWidth={active ? 2.2 : 1.6} />
                </Link>
            </div>
        )
    }

    return (
        // relative + z-10 para as decorações côncavas ficarem acima dos items vizinhos
        <div className="relative z-0">
            {active && (
                <>
                    {/* Canto côncavo superior — circle transparente + box-shadow no CONTENT_BG */}
                    {/* Posicionado acima do item, flush à direita */}
                    {/* box-shadow: 8px right, 8px down = preenche o canto convexo */}
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-full right-0 h-4 w-4 rounded-full"
                        style={{ boxShadow: `8px 8px 0 0 ${CONTENT_BG}`, zIndex: 1 }}
                    />
                    {/* Canto côncavo inferior */}
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-full right-0 h-4 w-4 rounded-full"
                        style={{ boxShadow: `8px -8px 0 0 ${CONTENT_BG}`, zIndex: 1 }}
                    />
                </>
            )}

            <Link
                href={item.href}
                className="relative flex items-center gap-2.5 py-2 text-[12.5px] transition-colors duration-150"
                style={{
                    // Ativo: pill que cobre da margem esquerda até a borda direita do sidebar
                    // rounded apenas na esquerda — a direita encosta na borda do sidebar
                    marginLeft: active ? '8px' : '6px',
                    marginRight: active ? '-1px' : '6px',
                    paddingLeft: '10px',
                    paddingRight: '12px',
                    borderRadius: active ? '10px 0 0 10px' : '8px',
                    background: active ? CONTENT_BG : 'transparent',
                    color: active ? (resolvedDark ? S.cream : '#2E1408') : S.muted,
                    fontWeight: active ? 600 : 400,
                    // o item ativo fica em z-index acima das decorações
                    zIndex: active ? 2 : 'auto',
                    position: 'relative',
                }}
                onMouseEnter={(e) => {
                    if (!active) {
                        (e.currentTarget as HTMLElement).style.background = S.hoverBg
                        ;(e.currentTarget as HTMLElement).style.color = S.hoverText
                    }
                }}
                onMouseLeave={(e) => {
                    if (!active) {
                        (e.currentTarget as HTMLElement).style.background = 'transparent'
                        ;(e.currentTarget as HTMLElement).style.color = S.muted
                    }
                }}
            >
                {/* Ícone com pill de destaque quando ativo */}
                <span
                    className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md"
                    style={active ? {
                        background: 'rgba(194, 79, 22, 0.12)',
                        color: S.activeText,
                    } : {
                        color: 'inherit',
                    }}
                >
                    <item.icon size={14} strokeWidth={active ? 2.2 : 1.6} />
                </span>
                <span className="truncate">{item.label}</span>
            </Link>
        </div>
    )
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────

export function AppSidebar({ role, collapsed, resolvedDark }: AppSidebarProps) {
    const [mounted, setMounted] = useState(false)
    const { url } = usePage()

    useEffect(() => { setMounted(true) }, [])

    const currentRole = role ?? 'funcionario'
    const visible = NAV_ITEMS
        .filter((item) => item.roles.includes(currentRole as string))
        .map((item) => {
            if (item.label === 'Dashboard' && currentRole === 'gestor') {
                return { ...item, href: '/dashboard/gestor' }
            }

            return item
        })

    function isActive(href: string) {
        return url.startsWith(href)
    }

    function handleLogout() {
        router.post('/logout')
    }

    const sidebarWidth = collapsed ? '52px' : '220px'

    return (
        <aside
            className="flex flex-col transition-[width] duration-200 ease-in-out"
            style={{
                width:       sidebarWidth,
                minWidth:    sidebarWidth,
                background:  S.bg,
                borderRight: `1px solid ${S.border}`,
            }}
        >
            {/* Logo — suppressHydrationWarning porque SSR pode ter src com hash diferente */}
            <div
                className="flex h-[72px] flex-shrink-0 items-center gap-3 overflow-hidden px-3"
                style={{ borderBottom: `1px solid ${S.logoBorder}` }}
            >
                <img
                    suppressHydrationWarning
                    src={denteLogo}
                    alt="SMC logo"
                    className="h-[54px] w-[54px] flex-shrink-0 object-contain"
                    style={{ filter: 'brightness(0) invert(1)', opacity: 0.88 }}
                />
                {!collapsed && (
                    <div className="overflow-hidden">
                        <p className="text-[15px] font-bold tracking-widest" style={{ color: '#FFF5EE' }}>
                            SMC
                        </p>
                        <p className="text-[11px] tracking-widest" style={{ color: S.muted }}>
                            TREINAMENTOS
                        </p>
                    </div>
                )}
            </div>

            {/* Navigation — client-only para evitar hydration mismatch com bundle SSR */}
            <nav className="flex flex-1 flex-col gap-0.5 overflow-visible py-3">
                {mounted && SECTIONS.map((section) => {
                    const sectionItems = visible.filter((item) =>
                        section.items.includes(item.label)
                    )
                    if (sectionItems.length === 0) return null

                    return (
                        <div key={section.label} className="mb-1">
                            {!collapsed && (
                                <p
                                    className="mb-1 px-3 text-[9px] font-semibold uppercase tracking-widest"
                                    style={{ color: S.sectionLbl }}
                                >
                                    {section.label}
                                </p>
                            )}
                            {sectionItems.map((item) => (
                                <NavLink
                                    key={item.href}
                                    item={item}
                                    active={isActive(item.href)}
                                    collapsed={collapsed}
                                    resolvedDark={resolvedDark}
                                />
                            ))}
                        </div>
                    )
                })}
            </nav>

            {/* Footer — logout */}
            <div className="py-2" style={{ borderTop: `1px solid ${S.footerBdr}` }}>
                <button
                    type="button"
                    onClick={handleLogout}
                    title={collapsed ? 'Sair' : undefined}
                    className={[
                        'flex w-full items-center gap-2.5 py-1.5 text-[12.5px] transition-colors duration-150',
                        collapsed ? 'justify-center' : 'px-3',
                    ].join(' ')}
                    style={{ color: S.muted }}
                    onMouseEnter={(e) => {
                        ;(e.currentTarget as HTMLElement).style.background = S.hoverBg
                        ;(e.currentTarget as HTMLElement).style.color = S.activeText
                    }}
                    onMouseLeave={(e) => {
                        ;(e.currentTarget as HTMLElement).style.background = 'transparent'
                        ;(e.currentTarget as HTMLElement).style.color = S.muted
                    }}
                >
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center">
                        <LogOut size={14} strokeWidth={1.6} />
                    </span>
                    {!collapsed && <span>Sair</span>}
                </button>
            </div>
        </aside>
    )
}
