#!/usr/bin/env bash
set -e

# ─────────────────────────────────────────────
# Backend entrypoint — Dev
# Roda antes de iniciar o Octane.
# Se VAULT_ADDR estiver definido, injeta secrets
# do Vault antes de qualquer outra coisa.
# ─────────────────────────────────────────────

# ─── 1. Vault Secret Injection ────────────────
# Secrets sensíveis (APP_KEY, DB_PASSWORD, JWT_SECRET, etc.)
# são lidos do Vault e exportados como variáveis de ambiente.
# Isso garante que nenhum secret sensível precise estar no .env.
if [ -n "$VAULT_ADDR" ] && [ -n "$VAULT_TOKEN" ]; then
    echo "[entrypoint] Aguardando Vault ($VAULT_ADDR)..."
    until curl -sf "$VAULT_ADDR/v1/sys/health" > /dev/null 2>&1; do
        sleep 2
    done

    echo "[entrypoint] Injetando secrets do Vault (${VAULT_SECRET_PATH:-secret/smc/dev})..."

    VAULT_RESPONSE=$(curl -sf \
        -H "X-Vault-Token: $VAULT_TOKEN" \
        "$VAULT_ADDR/v1/${VAULT_SECRET_PATH:-secret/smc/dev}" \
        2>/dev/null) || true

    if [ -n "$VAULT_RESPONSE" ]; then
        # Extrai e exporta cada secret como variável de ambiente
        # KV v2: resposta em .data.data.<KEY>
        eval "$(php -r "
            \$resp = json_decode(file_get_contents('php://stdin'), true);
            \$secrets = \$resp['data']['data'] ?? \$resp['data'] ?? [];
            foreach (\$secrets as \$k => \$v) {
                if (!empty(\$v)) {
                    echo 'export ' . strtoupper(\$k) . '=' . escapeshellarg(\$v) . PHP_EOL;
                }
            }
        " <<< "$VAULT_RESPONSE")"
        echo "[entrypoint] Secrets injetados com sucesso."
    else
        echo "[entrypoint] AVISO: Vault acessível mas sem resposta válida. Usando variáveis do .env."
    fi
fi

# ─── 2. Setup inicial ─────────────────────────
echo "[entrypoint] Iniciando setup..."

# Gera APP_KEY se não estiver definida (fallback se Vault não tiver)
if [ -z "$APP_KEY" ]; then
    echo "[entrypoint] APP_KEY ausente — gerando..."
    php artisan key:generate --force
fi

# Garante permissões de storage
chmod -R 775 storage bootstrap/cache 2>/dev/null || true

# Instala dependências se vendor/ não existir (container fresh)
if [ ! -d "vendor" ]; then
    echo "[entrypoint] vendor/ ausente — rodando composer install..."
    composer install --no-interaction --prefer-dist --optimize-autoloader
fi

echo "[entrypoint] Setup concluído. Iniciando FrankenPHP..."
exec php artisan octane:start \
    --server=frankenphp \
    --caddyfile=/etc/caddy/Caddyfile.dev \
    --port=80 \
    --admin-port=2019
