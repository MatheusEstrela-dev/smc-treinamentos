import { useTransition } from 'react'
import { useForm } from '@inertiajs/react'
import { SmdAuthLayout } from '@/components/templates/SmdAuthLayout'
import { SmdField } from '@/components/molecules/SmdField'
import { AuthButton } from '@/components/atoms/AuthButton'

interface Props {
    token: string
    status?: string
}

export default function ResetPassword({ token, status }: Props) {
    const [isPending, startTransition] = useTransition()

    const form = useForm({
        token,
        password: '',
        password_confirmation: '',
    })

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        startTransition(() => {
            form.post('/reset-password', {
                onFinish: () => form.reset('password', 'password_confirmation'),
            })
        })
    }

    return (
        <SmdAuthLayout title="Redefinir Senha">
            <div className="smd-panel fi fi-0">
                <div className="smd-tabs">
                    <span
                        className="smd-tab smd-tab-active"
                        style={{ cursor: 'default' }}
                    >
                        Redefinir Senha
                    </span>
                </div>

                {status && (
                    <div className="smd-status fu fu-0">{status}</div>
                )}

                {form.errors.token && (
                    <div className="smd-status fu fu-0" style={{ borderColor: 'var(--s-err)', background: 'rgba(255,100,80,0.08)', color: 'var(--s-err)' }}>
                        {form.errors.token}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <SmdField
                        id="password"
                        label="Nova Senha"
                        icon="lock"
                        type="password"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        error={form.errors.password}
                        animClass="fu fu-1"
                    />
                    <SmdField
                        id="password_confirmation"
                        label="Confirmar Senha"
                        icon="lock"
                        type="password"
                        value={form.data.password_confirmation}
                        onChange={(e) => form.setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        error={form.errors.password_confirmation}
                        animClass="fu fu-2"
                    />
                    <div className="fu fu-3">
                        <AuthButton processing={form.processing || isPending}>
                            Salvar Nova Senha
                        </AuthButton>
                    </div>
                </form>
            </div>
        </SmdAuthLayout>
    )
}
