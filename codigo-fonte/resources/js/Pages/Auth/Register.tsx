import { Head, useForm } from '@inertiajs/react'
import type { FormEvent } from 'react'

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    })

    function submit(e: FormEvent) {
        e.preventDefault()
        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        })
    }

    return (
        <>
            <Head title="Cadastro" />
            <style>{`
                @keyframes fadeUp {
                    from { opacity: 0; transform: translateY(14px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes floatY {
                    0%, 100% { transform: translateY(0); }
                    50%      { transform: translateY(-10px); }
                }
                @keyframes ripple {
                    0%   { transform: scale(0.85); opacity: 0.5; }
                    100% { transform: scale(1.5);  opacity: 0; }
                }
                .fu   { animation: fadeUp 0.55s cubic-bezier(.22,1,.36,1) both; }
                .fu-1 { animation-delay: 0.08s; }
                .fu-2 { animation-delay: 0.16s; }
                .fu-3 { animation-delay: 0.24s; }
                .fu-4 { animation-delay: 0.32s; }
                .fu-5 { animation-delay: 0.40s; }
                .float { animation: floatY 5s ease-in-out infinite; }
                .ripple-ring {
                    position: absolute; inset: 0; border-radius: 9999px;
                    border: 1px solid rgba(59,130,246,0.4);
                    animation: ripple 3s ease-out infinite;
                }
                .dot-bg {
                    background-image: radial-gradient(rgba(59,130,246,0.18) 1px, transparent 1px);
                    background-size: 22px 22px;
                }
                .smc-input {
                    width: 100%;
                    padding: 0.75rem 1rem;
                    background: #0f172a;
                    border: 1px solid #1e293b;
                    border-radius: 0.5rem;
                    color: #f1f5f9;
                    font-size: 0.875rem;
                    transition: border-color 0.2s, box-shadow 0.2s;
                }
                .smc-input::placeholder { color: #334155; }
                .smc-input:hover  { border-color: #334155; }
                .smc-input:focus  {
                    outline: none;
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 3px rgba(59,130,246,0.12);
                }
                .smc-input.err { border-color: rgba(239,68,68,0.5); }
            `}</style>

            <div className="min-h-screen flex" style={{ background: '#020817' }}>

                {/* ── Left panel ──────────────────────────────────── */}
                <div
                    className="hidden lg:flex lg:w-5/12 xl:w-1/2 relative overflow-hidden flex-col justify-between p-12"
                    style={{ background: 'linear-gradient(145deg, #0d1b38 0%, #0a1628 60%, #050e1f 100%)' }}
                >
                    {/* Dot grid */}
                    <div className="absolute inset-0 dot-bg" style={{ opacity: 0.6 }} />

                    {/* Blueprint cross-lines */}
                    <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.06 }} xmlns="http://www.w3.org/2000/svg">
                        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#3b82f6" strokeWidth="1" strokeDasharray="6 6" />
                        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#3b82f6" strokeWidth="1" strokeDasharray="6 6" />
                    </svg>

                    {/* Floating orbit decoration */}
                    <div className="absolute top-16 right-12 float" style={{ width: 140, height: 140 }}>
                        <div className="ripple-ring" />
                        <div className="absolute inset-0 rounded-full border border-blue-500/25" />
                        <div className="absolute inset-5 rounded-full border border-blue-400/20" />
                        <div
                            className="absolute inset-10 rounded-full"
                            style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)' }}
                        />
                    </div>

                    {/* Geometric corner accent */}
                    <div className="absolute bottom-24 right-10" style={{ opacity: 0.2 }}>
                        <svg width="110" height="110" viewBox="0 0 110 110" fill="none">
                            <rect x="5"  y="5"  width="100" height="100" stroke="#3b82f6" strokeWidth="0.5" strokeDasharray="5 5" />
                            <rect x="22" y="22" width="66"  height="66"  stroke="#3b82f6" strokeWidth="0.5" />
                            <line x1="5" y1="5"   x2="105" y2="105" stroke="#3b82f6" strokeWidth="0.5" strokeDasharray="4 4" />
                            <line x1="105" y1="5" x2="5"   y2="105" stroke="#3b82f6" strokeWidth="0.5" strokeDasharray="4 4" />
                            <circle cx="55" cy="55" r="10" stroke="#3b82f6" strokeWidth="0.5" />
                        </svg>
                    </div>

                    {/* Brand */}
                    <div className="relative z-10">
                        <div className="flex items-center gap-2.5 mb-14">
                            <div
                                className="w-8 h-8 rounded flex items-center justify-center flex-shrink-0"
                                style={{ background: '#2563eb' }}
                            >
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                                </svg>
                            </div>
                            <span className="text-white font-semibold text-sm tracking-wider uppercase" style={{ letterSpacing: '0.12em' }}>
                                SMC Treinamentos
                            </span>
                        </div>

                        <h2 className="text-4xl font-bold leading-snug mb-4" style={{ color: '#f1f5f9' }}>
                            Controle total<br />
                            <span style={{ color: '#60a5fa' }}>dos seus<br />treinamentos</span>
                        </h2>
                        <p className="text-sm leading-relaxed max-w-xs" style={{ color: '#475569' }}>
                            Gerencie equipes, acompanhe certificações e monitore o progresso com precisão.
                        </p>
                    </div>

                    {/* Feature list */}
                    <div className="relative z-10">
                        <div className="space-y-3 mb-6">
                            {[
                                'Gestão centralizada de treinamentos',
                                'Controle de certificações e validades',
                                'Relatórios e dashboards em tempo real',
                            ].map((item) => (
                                <div key={item} className="flex items-center gap-3">
                                    <span className="font-mono text-xs" style={{ color: '#3b82f6' }}>▸</span>
                                    <span className="text-sm" style={{ color: '#475569' }}>{item}</span>
                                </div>
                            ))}
                        </div>
                        <div className="pt-5 border-t" style={{ borderColor: '#1e293b' }}>
                            <p className="font-mono text-xs" style={{ color: '#1e3a5f' }}>v2.0 — 2026</p>
                        </div>
                    </div>
                </div>

                {/* ── Right form panel ────────────────────────────── */}
                <div className="flex-1 flex items-center justify-center p-8">
                    <div className="w-full max-w-sm">

                        {/* Mobile brand */}
                        <div className="lg:hidden flex items-center justify-center gap-2 mb-10">
                            <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: '#2563eb' }}>
                                <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
                                </svg>
                            </div>
                            <span className="font-bold text-white text-base tracking-wide">SMC Treinamentos</span>
                        </div>

                        {/* Heading */}
                        <div className="mb-8 fu">
                            <p className="font-mono text-xs uppercase tracking-widest mb-1.5" style={{ color: '#334155', letterSpacing: '0.18em' }}>
                                Novo acesso
                            </p>
                            <h1 className="text-2xl font-bold" style={{ color: '#f1f5f9' }}>
                                Crie sua conta
                            </h1>
                        </div>

                        <form onSubmit={submit} className="space-y-4">

                            {/* Usuário */}
                            <div className="fu fu-1">
                                <label
                                    htmlFor="name"
                                    className="block font-mono text-xs uppercase tracking-widest mb-2"
                                    style={{ color: '#475569', letterSpacing: '0.14em' }}
                                >
                                    Usuário
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    autoComplete="name"
                                    placeholder="seu nome completo"
                                    className={`smc-input${errors.name ? ' err' : ''}`}
                                    required
                                />
                                {errors.name && (
                                    <p className="mt-1.5 font-mono text-xs" style={{ color: '#f87171' }}>{errors.name}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div className="fu fu-2">
                                <label
                                    htmlFor="email"
                                    className="block font-mono text-xs uppercase tracking-widest mb-2"
                                    style={{ color: '#475569', letterSpacing: '0.14em' }}
                                >
                                    E-mail
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    autoComplete="email"
                                    placeholder="voce@empresa.com"
                                    className={`smc-input${errors.email ? ' err' : ''}`}
                                    required
                                />
                                {errors.email && (
                                    <p className="mt-1.5 font-mono text-xs" style={{ color: '#f87171' }}>{errors.email}</p>
                                )}
                            </div>

                            {/* Senha */}
                            <div className="fu fu-3">
                                <label
                                    htmlFor="password"
                                    className="block font-mono text-xs uppercase tracking-widest mb-2"
                                    style={{ color: '#475569', letterSpacing: '0.14em' }}
                                >
                                    Senha
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    autoComplete="new-password"
                                    placeholder="mínimo 8 caracteres"
                                    className={`smc-input${errors.password ? ' err' : ''}`}
                                    required
                                />
                                {errors.password && (
                                    <p className="mt-1.5 font-mono text-xs" style={{ color: '#f87171' }}>{errors.password}</p>
                                )}
                            </div>

                            {/* Confirmar Senha */}
                            <div className="fu fu-4">
                                <label
                                    htmlFor="password_confirmation"
                                    className="block font-mono text-xs uppercase tracking-widest mb-2"
                                    style={{ color: '#475569', letterSpacing: '0.14em' }}
                                >
                                    Confirmar Senha
                                </label>
                                <input
                                    id="password_confirmation"
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    autoComplete="new-password"
                                    placeholder="repita a senha"
                                    className={`smc-input${errors.password_confirmation ? ' err' : ''}`}
                                    required
                                />
                                {errors.password_confirmation && (
                                    <p className="mt-1.5 font-mono text-xs" style={{ color: '#f87171' }}>{errors.password_confirmation}</p>
                                )}
                            </div>

                            {/* Submit */}
                            <div className="fu fu-5 pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-3 rounded-lg text-sm font-semibold text-white transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed"
                                    style={{
                                        background: processing ? '#1d4ed8' : '#2563eb',
                                        focusRingOffsetColor: '#020817',
                                    }}
                                    onMouseEnter={(e) => { if (!processing) (e.currentTarget.style.background = '#1d4ed8') }}
                                    onMouseLeave={(e) => { if (!processing) (e.currentTarget.style.background = '#2563eb') }}
                                >
                                    {processing ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                            Cadastrando...
                                        </span>
                                    ) : (
                                        'Criar conta'
                                    )}
                                </button>

                                <p className="text-center text-sm mt-5" style={{ color: '#334155' }}>
                                    Já tem uma conta?{' '}
                                    <a
                                        href="/login"
                                        className="font-medium transition-colors"
                                        style={{ color: '#60a5fa' }}
                                        onMouseEnter={(e) => (e.currentTarget.style.color = '#93c5fd')}
                                        onMouseLeave={(e) => (e.currentTarget.style.color = '#60a5fa')}
                                    >
                                        Entrar
                                    </a>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}
