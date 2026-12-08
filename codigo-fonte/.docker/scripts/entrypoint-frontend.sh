#!/usr/bin/env sh
set -e

# ─────────────────────────────────────────────
# Frontend entrypoint — Dev
# Inicia Vite HMR + SSR server em paralelo
# ─────────────────────────────────────────────

# Sempre roda bun install para garantir que node_modules está sincronizado
# com o bun.lockb do volume montado. bun install é idempotente e rápido
# quando as deps já estão instaladas.
echo "[entrypoint-frontend] Sincronizando dependências (bun install)..."
bun install --frozen-lockfile 2>/dev/null || bun install

echo "[entrypoint-frontend] Iniciando Vite HMR (5173)..."

bun run dev &
VITE_PID=$!

# SSR server só inicia após 'bun run build' gerar bootstrap/ssr/ssr.js
if [ -f "bootstrap/ssr/ssr.js" ]; then
    echo "[entrypoint-frontend] Iniciando SSR server (13714)..."
    bun run ssr &
    SSR_PID=$!
    wait $VITE_PID $SSR_PID
else
    echo "[entrypoint-frontend] SSR bundle não encontrado — apenas Vite HMR ativo."
    echo "[entrypoint-frontend] Para gerar: docker exec smc-bun-ssr-dev bun run build"
    wait $VITE_PID
fi
