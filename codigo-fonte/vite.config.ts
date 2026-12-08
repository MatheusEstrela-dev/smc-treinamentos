import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        // @vitejs/plugin-react ativa React Fast Refresh (HMR granular por componente)
        react(),
        tailwindcss(),
    ],

    build: {
        rollupOptions: {
            input: process.argv.includes('--ssr')
                ? resolve(__dirname, 'resources/js/ssr.tsx')
                : resolve(__dirname, 'resources/js/app.tsx'),
        },
    },

    resolve: {
        alias: {
            '@': resolve(__dirname, 'resources/js'),
        },
    },

    // Cache fora do bind mount para evitar conflitos em containers rootless
    cacheDir: '/tmp/.vite',

    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        hmr: {
            host: 'localhost',
            port: 5173,
            clientPort: 5173,
            protocol: 'ws',
        },
        watch: {
            // Polling obrigatório para bind mounts Docker (inotify não funciona)
            usePolling: true,
            interval: 300,      // ms — balanço entre responsividade e CPU
            ignored: [
                '**/node_modules/**',
                '**/vendor/**',
                '**/.git/**',
                '**/storage/logs/**',
                '**/bootstrap/cache/**',
            ],
        },
    },
})
