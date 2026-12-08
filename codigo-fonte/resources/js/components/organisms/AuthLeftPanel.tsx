import { AuthStats } from '@/components/molecules/AuthStats'
import { AuthFeatures } from '@/components/molecules/AuthFeatures'

const STATS = [
    { value: '2.4k', label: 'Colaboradores' },
    { value: '98%',  label: 'Conformidade'  },
    { value: '340',  label: 'Treinamentos'  },
]

const FEATURES = [
    'Gestão centralizada de treinamentos',
    'Controle de certificações e validades',
    'Dashboards e relatórios em tempo real',
    'Conformidade e auditoria automatizada',
]

export function AuthLeftPanel() {
    return (
        <div className="lp">
            {/* Giant italic watermark */}
            <div className="wm">S</div>

            {/* Vertical edge text */}
            <div className="vert">Sistema de Controle de Treinamentos — SMC 2026</div>

            {/* Corner bracket — top left */}
            <svg className="brk brk-tl" width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path d="M28 0H0V28" stroke="var(--amber)" strokeWidth="1.5" />
            </svg>

            {/* Corner bracket — bottom right */}
            <svg className="brk brk-br" width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path d="M28 0H0V28" stroke="var(--amber)" strokeWidth="1.5" />
            </svg>

            {/* Top: heading block */}
            <div>
                <div
                    className="fu fu-0"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        marginBottom: '2.25rem',
                    }}
                >
                    <span
                        style={{
                            fontSize: '0.56rem',
                            letterSpacing: '0.26em',
                            textTransform: 'uppercase',
                            color: 'var(--muted)',
                        }}
                    >
                        Área Restrita
                    </span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--rule)' }} />
                    <span
                        style={{
                            fontSize: '0.5rem',
                            fontFamily: 'IBM Plex Mono',
                            color: 'var(--muted)',
                            letterSpacing: '0.08em',
                        }}
                    >
                        REF-2026/01
                    </span>
                </div>

                <h1
                    className="disp fu fu-1"
                    style={{ fontSize: 'clamp(3.75rem, 7.5vw, 7rem)' }}
                >
                    Bem-vindo
                </h1>
                <h1
                    className="disp-out fu fu-2"
                    style={{ fontSize: 'clamp(3.75rem, 7.5vw, 7rem)' }}
                >
                    ao sistema
                </h1>

                <AuthStats stats={STATS} animClass="fu fu-3" />
            </div>

            {/* Bottom: description + features */}
            <div className="fu fu-4">
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.7rem',
                        marginBottom: '1.1rem',
                    }}
                >
                    <div style={{ width: 24, height: '1.5px', background: 'var(--amber)' }} />
                    <span
                        style={{
                            fontSize: '0.54rem',
                            letterSpacing: '0.22em',
                            textTransform: 'uppercase',
                            color: 'var(--muted)',
                        }}
                    >
                        Plataforma
                    </span>
                </div>
                <p
                    style={{
                        fontSize: '0.67rem',
                        color: 'var(--muted)',
                        lineHeight: 1.85,
                        maxWidth: 310,
                        marginBottom: '1.5rem',
                    }}
                >
                    Gestão integrada de treinamentos corporativos com controle de certificações,
                    conformidade regulatória e relatórios em tempo real.
                </p>
                <AuthFeatures features={FEATURES} />
            </div>
        </div>
    )
}
