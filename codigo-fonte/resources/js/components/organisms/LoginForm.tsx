import { useForm } from '@inertiajs/react'
import { useTransition } from 'react'
import { AuthField } from '@/components/molecules/AuthField'
import { AuthCheckbox } from '@/components/atoms/AuthCheckbox'
import { AuthButton } from '@/components/atoms/AuthButton'

interface LoginFormProps {
    status?: string
}

export function LoginForm({ status }: LoginFormProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        codigo_pessoa: '',
        password: '',
        remember: false as boolean,
    })

    const [isPending, startTransition] = useTransition()

    function submit(e: React.FormEvent) {
        e.preventDefault()
        startTransition(() => {
            post('/login', { onFinish: () => reset('password') })
        })
    }

    const isLoading = processing || isPending

    return (
        <div style={{ maxWidth: 360, width: '100%' }}>
            {/* Status flash */}
            {status && (
                <div
                    className="fu fu-0"
                    style={{
                        marginBottom: '2rem',
                        padding: '0.7rem 1rem',
                        border: '1px solid rgba(180,83,9,0.35)',
                        background: 'rgba(180,83,9,0.04)',
                        fontSize: '0.67rem',
                        color: 'var(--amber)',
                        letterSpacing: '0.04em',
                    }}
                >
                    {status}
                </div>
            )}

            {/* Form heading */}
            <div className="fu fu-0" style={{ marginBottom: '2.5rem' }}>
                <p
                    style={{
                        fontSize: '0.56rem',
                        letterSpacing: '0.26em',
                        textTransform: 'uppercase',
                        color: 'var(--muted)',
                        marginBottom: '0.5rem',
                    }}
                >
                    Identificação
                </p>
                <h2
                    style={{
                        fontFamily: 'Cormorant Garamond, Georgia, serif',
                        fontStyle: 'italic',
                        fontWeight: 300,
                        fontSize: '2.1rem',
                        color: 'var(--ink)',
                        lineHeight: 1.1,
                    }}
                >
                    Faça seu login
                </h2>
            </div>

            <form onSubmit={submit}>
                {/* Email field */}
                <AuthField
                    id="codigo_pessoa"
                    label="Código Pessoa"
                    number="01"
                    type="text"
                    value={data.codigo_pessoa}
                    onChange={(e) => setData('codigo_pessoa', e.target.value)}
                    autoComplete="username"
                    placeholder="Ex: ADM001"
                    error={errors.codigo_pessoa}
                    animClass="fu fu-1"
                />

                {/* Password field */}
                <AuthField
                    id="password"
                    label="Senha"
                    number="02"
                    type="password"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    error={errors.password}
                    animClass="fu fu-2"
                />

                {/* Remember me */}
                <div className="fu fu-3" style={{ marginBottom: '2.5rem' }}>
                    <AuthCheckbox
                        id="remember"
                        checked={data.remember}
                        onChange={(value) => setData('remember', value)}
                        label="Manter sessão ativa"
                    />
                </div>

                {/* Submit button */}
                <div className="fu fu-4">
                    <AuthButton processing={isLoading}>
                        →&nbsp;&nbsp;Entrar no sistema
                    </AuthButton>
                </div>

                {/* Bottom links */}
                <div
                    className="fu fu-5"
                    style={{
                        marginTop: '1.75rem',
                        paddingTop: '1.5rem',
                        borderTop: '1px solid var(--rule)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <a
                        href="/forgot-password"
                        style={{
                            fontSize: '0.6rem',
                            color: 'var(--muted)',
                            textDecoration: 'none',
                            letterSpacing: '0.06em',
                            transition: 'color 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--amber)')}
                        onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
                    >
                        Recuperar acesso
                    </a>
                    <a
                        href="/register"
                        style={{
                            fontSize: '0.6rem',
                            color: 'var(--ink)',
                            textDecoration: 'none',
                            letterSpacing: '0.06em',
                            fontWeight: 500,
                            transition: 'color 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--amber)')}
                        onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ink)')}
                    >
                        Criar conta →
                    </a>
                </div>
            </form>
        </div>
    )
}
