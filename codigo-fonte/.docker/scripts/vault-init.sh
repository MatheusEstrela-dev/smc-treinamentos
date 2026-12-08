#!/usr/bin/env sh
set -e

# ─────────────────────────────────────────────
# Vault Init — Seed de secrets para dev
# Executa uma vez ao subir o ambiente.
# Vault já inicia com KV v2 em dev mode.
# ─────────────────────────────────────────────

echo "[vault-init] Aguardando Vault em $VAULT_ADDR..."
until vault status -address="$VAULT_ADDR" > /dev/null 2>&1; do
    sleep 2
done
echo "[vault-init] Vault disponível."

# Garante que o path secret/ usa KV v2
vault secrets enable -address="$VAULT_ADDR" -path=secret kv-v2 2>/dev/null \
    && echo "[vault-init] KV v2 habilitado em secret/" \
    || echo "[vault-init] KV v2 já estava habilitado."

# ─── Gera JWT_SECRET forte se não vier do .env ────────────────
JWT_SECRET_VALUE="${JWT_SECRET:-$(vault write -address="$VAULT_ADDR" \
    -field=random_bytes sys/tools/random/64 format=base64 2>/dev/null \
    || openssl rand -base64 64 | tr -d '\n')}"

# ─── Escreve todos os secrets sensíveis da aplicação ──────────
echo "[vault-init] Escrevendo secrets em secret/smc/dev..."
vault kv put -address="$VAULT_ADDR" secret/smc/dev \
    APP_KEY="${APP_KEY}" \
    DB_PASSWORD="${DB_PASSWORD}" \
    DB_USERNAME="${DB_USERNAME}" \
    DB_DATABASE="${DB_DATABASE}" \
    JWT_SECRET="${JWT_SECRET_VALUE}" \
    SENTRY_DSN="${SENTRY_DSN:-}" \
    REDIS_PASSWORD="${REDIS_PASSWORD:-}"

echo "[vault-init] Secrets escritos:"
vault kv get -address="$VAULT_ADDR" -format=table \
    -field='' secret/smc/dev 2>/dev/null \
    || vault kv get -address="$VAULT_ADDR" secret/smc/dev | grep -E "^(Key|---)" | head -5

echo "[vault-init] Concluído. Vault UI: http://localhost:8200/ui (token: $VAULT_TOKEN)"
