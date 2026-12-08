import { createInertiaApp } from '@inertiajs/react'
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { route } from 'ziggy-js'
import '../css/app.css'

// Expõe route() globalmente para uso em componentes sem import direto
window.route = route

// Theme init — runs before first React render to avoid flash.
// Reads stored preference ('dark' | 'light' | 'system') and falls back to
// the OS prefers-color-scheme when preference is 'system' or unset.
if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('smc:theme')   // 'dark' | 'light' | 'system' | null
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const isDark =
        stored === 'dark' ||
        (stored !== 'light' && systemDark)              // 'system' or unset → follow OS
    document.documentElement.classList.toggle('dark', isDark)
}

createInertiaApp({
    title: (title) => `${title} — SMC Treinamentos`,

    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),

    setup({ el, App, props }) {
        // Se o elemento já tem conteúdo (gerado pelo SSR server),
        // hidrata em vez de re-renderizar — preserva estado e evita flash.
        // Em dev sem SSR ativo, el é vazio → cai no createRoot → HMR funciona.
        if (el.childNodes.length > 0) {
            hydrateRoot(el, <App {...props} />)
            return
        }
        createRoot(el).render(<App {...props} />)
    },

    progress: {
        color: '#C24F16',
    },
})
