import { useState, useTransition } from 'react'
import { useForm } from '@inertiajs/react'
import { AuthTabSwitcher } from '@/components/molecules/AuthTabSwitcher'
import type { TabId } from '@/components/molecules/AuthTabSwitcher'
import { SmdField } from '@/components/molecules/SmdField'
import { AuthButton } from '@/components/atoms/AuthButton'

interface SmdLoginPanelProps {
    status?: string
}

export function SmdLoginPanel({ status }: SmdLoginPanelProps) {
    const [activeTab, setActiveTab] = useState<TabId>('login')
    const [isPending, startTransition] = useTransition()

    const loginForm = useForm({ codigo_pessoa: '', password: '' })
    const forgotForm = useForm({ codigo_pessoa: '' })

    function handleLogin(e: React.FormEvent) {
        e.preventDefault()
        startTransition(() => {
            loginForm.post('/login', { onFinish: () => loginForm.reset('password') })
        })
    }

    function handleForgot(e: React.FormEvent) {
        e.preventDefault()
        startTransition(() => {
            forgotForm.post('/forgot-password', {
                onFinish: () => forgotForm.reset(),
            })
        })
    }

    return (
        <div className="smd-panel fi fi-0">
            <AuthTabSwitcher activeTab={activeTab} onTabChange={setActiveTab} />

            {status && (
                <div className="smd-status fu fu-0">{status}</div>
            )}

            {activeTab === 'login' ? (
                <form onSubmit={handleLogin}>
                    <SmdField
                        id="codigo_pessoa"
                        label="Código Pessoa"
                        icon="user"
                        type="text"
                        value={loginForm.data.codigo_pessoa}
                        onChange={(e) => loginForm.setData('codigo_pessoa', e.target.value)}
                        autoComplete="username"
                        placeholder="Ex: ADM001"
                        error={loginForm.errors.codigo_pessoa}
                        animClass="fu fu-1"
                    />
                    <SmdField
                        id="password"
                        label="Senha"
                        icon="lock"
                        type="password"
                        value={loginForm.data.password}
                        onChange={(e) => loginForm.setData('password', e.target.value)}
                        autoComplete="current-password"
                        placeholder="••••••••"
                        error={loginForm.errors.password}
                        animClass="fu fu-2"
                    />
                    <div className="fu fu-3">
                        <AuthButton processing={loginForm.processing || isPending}>
                            Entrar
                        </AuthButton>
                    </div>
                </form>
            ) : (
                <form onSubmit={handleForgot}>
                    <SmdField
                        id="forgot_codigo_pessoa"
                        label="Código Pessoa"
                        icon="user"
                        type="text"
                        value={forgotForm.data.codigo_pessoa}
                        onChange={(e) => forgotForm.setData('codigo_pessoa', e.target.value)}
                        autoComplete="username"
                        placeholder="Ex: ADM001"
                        error={forgotForm.errors.codigo_pessoa}
                        animClass="fu fu-1"
                    />
                    <div className="fu fu-2">
                        <AuthButton processing={forgotForm.processing || isPending}>
                            Enviar Link
                        </AuthButton>
                    </div>
                </form>
            )}
        </div>
    )
}
