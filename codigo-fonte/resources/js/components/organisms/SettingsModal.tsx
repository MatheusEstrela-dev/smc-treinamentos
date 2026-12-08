// resources/js/components/organisms/SettingsModal.tsx
import { useState } from 'react'
import { X, Upload, Moon, Sun, Monitor, BellRing, BellOff, KeyRound } from 'lucide-react'
import { ModalBackdrop } from '@/components/atoms/ModalBackdrop'
import { SettingsSideNav, type SettingsSection } from '@/components/molecules/SettingsSideNav'
import type { ThemePreference } from '@/hooks/useTheme'

// Bronze dark palette (modal stays dark in both themes — intentional brand element)
const S = {
    bg:      '#130A04',
    panel:   '#1E0F07',
    border:  'rgba(168, 64, 20, 0.15)',
    cream:   'rgba(255, 245, 238, 0.82)',
    muted:   'rgba(255, 245, 238, 0.35)',
    input:   '#26120A',
    inputBd: 'rgba(168, 64, 20, 0.20)',
    brand:   '#A84014',
    label:   'rgba(255, 245, 238, 0.50)',
} as const

interface SettingsModalProps {
    name: string
    preference: ThemePreference
    resolvedDark: boolean
    onSetTheme: (p: ThemePreference) => void
    onClose: () => void
}

// ─── Section panels ───────────────────────────────────────────────────────────

function PerfilPanel({ name }: { name: string }) {
    const [fullName, setFullName] = useState(name)
    const [cargo, setCargo]       = useState('')

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h3 className="text-[13px] font-semibold" style={{ color: S.cream }}>Meu Perfil</h3>
                <p className="mt-0.5 text-[11px]" style={{ color: S.muted }}>Informações básicas da sua conta</p>
            </div>

            <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: S.label }}>
                        Nome Completo
                    </span>
                    <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-lg px-3 py-2 text-[12.5px] outline-none"
                        style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }}
                        onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = S.brand }}
                        onBlur={(e)  => { (e.target as HTMLInputElement).style.borderColor = S.inputBd }}
                    />
                </label>

                <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: S.label }}>
                        Cargo / Função
                    </span>
                    <input
                        type="text"
                        value={cargo}
                        onChange={(e) => setCargo(e.target.value)}
                        placeholder="Ex: Analista de Treinamento"
                        className="w-full rounded-lg px-3 py-2 text-[12.5px] outline-none"
                        style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }}
                        onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = S.brand }}
                        onBlur={(e)  => { (e.target as HTMLInputElement).style.borderColor = S.inputBd }}
                    />
                </label>

                <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: S.label }}>
                        Assinatura Digital
                    </span>
                    <div
                        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed py-6"
                        style={{ borderColor: S.inputBd, background: S.input }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.brand }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = S.inputBd }}
                    >
                        <Upload size={18} style={{ color: S.muted }} strokeWidth={1.5} />
                        <p className="text-[11px]" style={{ color: S.muted }}>Arraste ou clique para enviar</p>
                        <p className="text-[10px]" style={{ color: 'rgba(255,245,238,0.22)' }}>PNG, JPG ou SVG · máx. 2 MB</p>
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-2">
                <button
                    type="button"
                    className="rounded-lg px-5 py-2 text-[12px] font-semibold"
                    style={{ background: S.brand, color: '#FFF5EE' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#A83E10' }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.brand }}
                >
                    Salvar Alterações
                </button>
            </div>
        </div>
    )
}

function NotificacoesPanel() {
    const [email, setEmail] = useState(true)
    const [push,  setPush]  = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h3 className="text-[13px] font-semibold" style={{ color: S.cream }}>Notificações</h3>
                <p className="mt-0.5 text-[11px]" style={{ color: S.muted }}>Gerencie como você recebe alertas</p>
            </div>

            {[
                { label: 'E-mail', sub: 'Receba resumos e alertas por e-mail',          value: email, set: setEmail },
                { label: 'Push',   sub: 'Notificações em tempo real no navegador',      value: push,  set: setPush  },
            ].map(({ label, sub, value, set }) => (
                <div key={label} className="flex items-center justify-between rounded-lg px-4 py-3"
                    style={{ background: S.input, border: `1px solid ${S.inputBd}` }}>
                    <div className="flex items-center gap-3">
                        {value
                            ? <BellRing size={16} strokeWidth={1.6} style={{ color: S.brand }} />
                            : <BellOff  size={16} strokeWidth={1.6} style={{ color: S.muted }} />
                        }
                        <div>
                            <p className="text-[12px] font-medium" style={{ color: S.cream }}>{label}</p>
                            <p className="text-[10.5px]" style={{ color: S.muted }}>{sub}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => set((v: boolean) => !v)}
                        className="relative h-5 w-9 rounded-full transition-colors duration-200"
                        style={{ background: value ? S.brand : 'rgba(255,245,238,0.12)' }}
                    >
                        <span
                            className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform duration-200"
                            style={{ transform: value ? 'translateX(18px)' : 'translateX(2px)' }}
                        />
                    </button>
                </div>
            ))}
        </div>
    )
}

// ─── Aparência panel — 3-way theme selector ───────────────────────────────────

const THEME_OPTIONS: { id: ThemePreference; label: string; sub: string; Icon: typeof Monitor }[] = [
    { id: 'system', label: 'Sistema',  sub: 'Segue a preferência do seu SO automaticamente', Icon: Monitor },
    { id: 'dark',   label: 'Escuro',   sub: 'Interface em tons escuros com identidade bronze', Icon: Moon   },
    { id: 'light',  label: 'Claro',    sub: 'Interface clara, ideal para ambientes externos',  Icon: Sun    },
]

function AparenciaPanel({ preference, onSetTheme }: { preference: ThemePreference; onSetTheme: (p: ThemePreference) => void }) {
    return (
        <div className="flex flex-col gap-6">
            <div>
                <h3 className="text-[13px] font-semibold" style={{ color: S.cream }}>Aparência</h3>
                <p className="mt-0.5 text-[11px]" style={{ color: S.muted }}>
                    Escolha o tema ou deixe o sistema decidir
                </p>
            </div>

            <div className="flex flex-col gap-3">
                {THEME_OPTIONS.map(({ id, label, sub, Icon }) => {
                    const active = preference === id
                    return (
                        <button
                            key={id}
                            type="button"
                            onClick={() => onSetTheme(id)}
                            className="flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors"
                            style={{
                                background: active ? S.input : 'transparent',
                                border: `1px solid ${active ? S.brand : S.inputBd}`,
                            }}
                        >
                            <Icon size={16} strokeWidth={1.6} style={{ color: active ? S.brand : S.muted }} />
                            <div className="flex-1">
                                <p className="text-[12px] font-medium" style={{ color: active ? S.cream : S.muted }}>
                                    {label}
                                </p>
                                <p className="text-[10.5px]" style={{ color: S.muted }}>{sub}</p>
                            </div>
                            {active && <span className="h-2 w-2 rounded-full" style={{ background: S.brand }} />}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

function SegurancaPanel() {
    return (
        <div className="flex flex-col gap-6">
            <div>
                <h3 className="text-[13px] font-semibold" style={{ color: S.cream }}>Segurança</h3>
                <p className="mt-0.5 text-[11px]" style={{ color: S.muted }}>Gerencie sua senha e acesso</p>
            </div>

            <div className="flex flex-col gap-4">
                {['Senha Atual', 'Nova Senha', 'Confirmar Nova Senha'].map((lbl) => (
                    <label key={lbl} className="flex flex-col gap-1.5">
                        <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: S.label }}>
                            {lbl}
                        </span>
                        <div className="relative">
                            <input
                                type="password"
                                className="w-full rounded-lg py-2 pl-3 pr-10 text-[12.5px] outline-none"
                                style={{ background: S.input, border: `1px solid ${S.inputBd}`, color: S.cream }}
                                onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = S.brand }}
                                onBlur={(e)  => { (e.target as HTMLInputElement).style.borderColor = S.inputBd }}
                            />
                            <KeyRound size={13} strokeWidth={1.6}
                                className="absolute right-3 top-1/2 -translate-y-1/2"
                                style={{ color: S.muted }} />
                        </div>
                    </label>
                ))}
            </div>

            <div className="flex justify-end pt-2">
                <button
                    type="button"
                    className="rounded-lg px-5 py-2 text-[12px] font-semibold"
                    style={{ background: S.brand, color: '#FFF5EE' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#A83E10' }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = S.brand }}
                >
                    Atualizar Senha
                </button>
            </div>
        </div>
    )
}

// ─── Main modal ───────────────────────────────────────────────────────────────

export function SettingsModal({ name, preference, resolvedDark: _resolvedDark, onSetTheme, onClose }: SettingsModalProps) {
    const [section, setSection] = useState<SettingsSection>('perfil')

    return (
        <ModalBackdrop onClose={onClose}>
            <div
                className="flex overflow-hidden rounded-2xl shadow-2xl"
                style={{
                    width: '680px',
                    maxWidth: 'calc(100vw - 32px)',
                    maxHeight: 'calc(100vh - 64px)',
                    background: S.bg,
                    border: `1px solid ${S.border}`,
                    boxShadow: '0 32px 80px rgba(0,0,0,0.72), 0 0 0 1px rgba(194,79,22,0.08)',
                }}
            >
                {/* Left nav */}
                <SettingsSideNav active={section} onChange={setSection} />

                {/* Right panel */}
                <div className="flex flex-1 flex-col overflow-hidden" style={{ background: S.panel }}>
                    {/* Panel header */}
                    <div className="flex h-14 flex-shrink-0 items-center justify-end px-5"
                        style={{ borderBottom: `1px solid ${S.border}` }}>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Fechar"
                            className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
                            style={{ color: S.muted }}
                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = S.cream }}
                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = S.muted }}
                        >
                            <X size={16} strokeWidth={1.6} />
                        </button>
                    </div>

                    {/* Scrollable content */}
                    <div className="flex-1 overflow-y-auto px-7 py-6">
                        {section === 'perfil'       && <PerfilPanel name={name} />}
                        {section === 'notificacoes' && <NotificacoesPanel />}
                        {section === 'aparencia'    && <AparenciaPanel preference={preference} onSetTheme={onSetTheme} />}
                        {section === 'seguranca'    && <SegurancaPanel />}
                    </div>
                </div>
            </div>
        </ModalBackdrop>
    )
}
