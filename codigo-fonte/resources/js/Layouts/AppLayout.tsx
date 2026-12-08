import { Link, usePage } from '@inertiajs/react'
import { type ReactNode } from 'react'
import type { PageProps } from '@/types'
import Sidebar from '@/components/organisms/Sidebar' // 👈 Certifique-se que o caminho está correto

interface Props {
    children: ReactNode
    title?: string
}

export default function AppLayout({ children, title }: Props) {
    const { auth, flash } = usePage<PageProps>().props

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
            
            {/* ── Sidebar Lateral (Fixa) ────────────────── */}
            <aside className="hidden md:flex md:flex-shrink-0">
                <Sidebar />
            </aside>

            {/* ── Área Principal (Flexível) ──────────────── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                
                {/* ── Navbar Superior ────────────────────── */}
                <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm z-10">
                    <div className="px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between h-16 items-center">
                            
                            {/* Identificação do Sistema / Título */}
                            <div className="flex items-center">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    SMC | {title || 'Plataforma de Treinamentos'}
                                </span>
                            </div>

                            {/* User Info & Logout */}
                            <div className="flex items-center gap-4">
                                {auth.user ? (
                                    <div className="flex items-center gap-3">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 leading-none">
                                                {auth.user.name}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1 capitalize">
                                                {auth.user.perfil}
                                            </p>
                                        </div>
                                        <Link
                                            href="/logout"
                                            method="post"
                                            as="button"
                                            className="ml-2 px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                                        >
                                            SAIR
                                        </Link>
                                    </div>
                                ) : (
                                    <Link href="/login" className="text-sm text-blue-600 hover:underline">
                                        Entrar
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </nav>

                {/* ── Conteúdo da Página ───────────────────── */}
                <main className="flex-1 overflow-y-auto focus:outline-none p-4 sm:p-6 lg:p-8">
                    
                    {/* Renderização de Mensagens Flash (Sucesso/Erro) */}
                    <div className="max-w-7xl mx-auto mb-6">
                        <FlashMessages flash={flash} />
                    </div>

                    {/* Conteúdo Dinâmico das Pages */}
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    )
}

/**
 * Componente interno para exibir alertas do Laravel
 */
function FlashMessages({ flash }: { flash: any }) {
    if (!flash?.success && !flash?.error && !flash?.warning) return null

    return (
        <div className="space-y-2">
            {flash.success && (
                <div className="p-4 text-sm text-green-800 rounded-lg bg-green-50 border border-green-200 shadow-sm animate-fade-in">
                    <span className="font-bold">Sucesso!</span> {flash.success}
                </div>
            )}
            {flash.error && (
                <div className="p-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200 shadow-sm animate-fade-in">
                    <span className="font-bold">Erro!</span> {flash.error}
                </div>
            )}
        </div>
    )
}