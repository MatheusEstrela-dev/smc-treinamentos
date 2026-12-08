import React from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function Sidebar() {
    const { url } = usePage();

    // Estrutura completa conforme sua identidade visual da SMC
    const menuSections = [
        {
            label: 'SISTEMA',
            items: [
                { path: '/dashboard', name: 'Dashboard', icon: '📊' },
                { path: '/usuarios', name: 'Gestão de Usuários', icon: '👤' },
                { path: '/gestao', name: 'Gestão Geral', icon: '⚙️' },
            ]
        },
        {
            label: 'OPERACIONAL',
            items: [
                { path: '/historico', name: 'Histórico de Registros', icon: '🕒' },
                { path: '/cadastro-gestor', name: 'Cadastro de Gestor', icon: '📝' },
            ]
        },
        {
            label: 'CLASSIFICAÇÃO',
            items: [
                { path: '/categorias', name: 'Categorias e subcategorias', icon: '📁' },
            ]
        }
    ];

    return (
        <aside className="w-64 h-screen bg-[#e06b25] flex flex-col flex-shrink-0 text-white shadow-xl z-50">
            
            {/* Header com Logo SMC */}
            <div className="p-8 border-b border-white/10 flex flex-col items-center">
                <h1 className="text-3xl font-black italic tracking-tighter">SMC</h1>
                <p className="text-[10px] uppercase font-bold opacity-90 text-center leading-tight mt-1">
                    Sociedade Mineira <br/> de Cultura
                </p>
            </div>

            {/* Navegação por Seções */}
            <nav className="flex-1 overflow-y-auto py-4">
                {menuSections.map((section, idx) => (
                    <div key={idx} className="mb-6">
                        <p className="px-6 text-[10px] font-black opacity-50 mb-2 tracking-widest">
                            {section.label}
                        </p>
                        {section.items.map((link) => (
                            <Link
                                key={link.path}
                                href={link.path}
                                className={`flex items-center gap-4 px-6 py-3 text-sm font-bold transition-all border-l-4 ${
                                    url.startsWith(link.path) 
                                        ? 'bg-[#3d7a7a] border-white' 
                                        : 'border-transparent hover:bg-white/10'
                                }`}
                            >
                                <span className="text-lg opacity-80">{link.icon}</span>
                                <span>{link.name}</span>
                            </Link>
                        ))}
                    </div>
                ))}
            </nav>

            {/* Rodapé / Sair */}
            <div className="p-6 border-t border-white/10">
                <Link 
                    href="/logout" 
                    method="post" 
                    as="button" 
                    className="flex items-center justify-center gap-3 w-full py-3 font-bold border border-white/30 rounded-lg hover:bg-white/20 transition-all active:scale-95"
                >
                    <span>📤</span>
                    <span>Sair</span>
                </Link>
            </div>
        </aside>
    );
}