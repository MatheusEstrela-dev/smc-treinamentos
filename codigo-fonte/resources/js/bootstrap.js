import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// ─── Laravel Echo (Reverb WebSocket) ─────────────────────────────────────────
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

try {
    window.Echo = new Echo({
        broadcaster: 'reverb',
        key:    import.meta.env.VITE_REVERB_APP_KEY  ?? 'smc-key',
        wsHost: import.meta.env.VITE_REVERB_HOST     ?? 'localhost',
        wsPort: Number(import.meta.env.VITE_REVERB_PORT ?? 8080),
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'http') === 'https',
        enabledTransports: ['ws', 'wss'],
    });
} catch (e) {
    console.warn('[Echo] WebSocket unavailable:', e);
}
