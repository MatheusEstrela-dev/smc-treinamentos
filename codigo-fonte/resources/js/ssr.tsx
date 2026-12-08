import { createInertiaApp } from '@inertiajs/react'
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers'
import { renderToString } from 'react-dom/server'
import '../css/app.css'

/**
 * Entry point do servidor SSR (Bun).
 * Este arquivo é compilado por `vite build --ssr` e gera
 * bootstrap/ssr/ssr.js, que é executado pelo container bun-ssr
 * na porta 13714.
 *
 * O Laravel chama esse servidor internamente (config/inertia.php)
 * para renderizar o HTML inicial de cada página — isomorfismo real.
 */
import createServer from '@inertiajs/react/server'

const port = process.env.VITE_INERTIA_SSR_PORT || 13714

createServer(
    (page) =>
        createInertiaApp({
            page,
            render: renderToString,
            title: (title) => `${title} — SMC Treinamentos`,

            // eager: true — necessário no SSR (sem lazy loading)
            resolve: (name) =>
                resolvePageComponent(
                    `./Pages/${name}.tsx`,
                    import.meta.glob('./Pages/**/*.tsx', { eager: true }),
                ),

            setup: ({ App, props }) => <App {...props} />,
        }),
    Number(port)
)
