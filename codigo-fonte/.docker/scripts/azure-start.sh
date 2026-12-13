#!/bin/sh
# ─────────────────────────────────────────────
# Boot do backend na Azure (Container Apps ou App Service com sidecars)
# 1. Aplica as migrations (tenta de novo enquanto o banco não responde)
# 2. Roda o seed de demonstração só quando o banco ainda não tem usuários
# 3. Sobe o Octane (FrankenPHP) na porta 80, que a plataforma expõe
# ─────────────────────────────────────────────
set -u

for tentativa in 1 2 3 4 5 6 7 8 9 10 11 12; do
    php artisan migrate --force && break
    echo "[azure-start] banco indisponível (tentativa ${tentativa}), nova tentativa em 5s"
    sleep 5
done

USUARIOS=$(php -r '
    try {
        $dsn = sprintf("pgsql:host=%s;port=%s;dbname=%s;sslmode=%s",
            getenv("DB_HOST"), getenv("DB_PORT") ?: "5432", getenv("DB_DATABASE"), getenv("DB_SSLMODE") ?: "prefer");
        $pdo = new PDO($dsn, getenv("DB_USERNAME"), getenv("DB_PASSWORD"));
        echo $pdo->query("select count(*) from users")->fetchColumn();
    } catch (Throwable $e) {
        echo "erro";
    }
')

if [ "$USUARIOS" = "0" ]; then
    echo "[azure-start] banco sem usuários: rodando o seed de demonstração"
    php artisan db:seed --force || echo "[azure-start] AVISO: o seed falhou"
else
    echo "[azure-start] seed ignorado (usuários no banco: ${USUARIOS})"
fi

exec php artisan octane:start \
    --server=frankenphp \
    --host=0.0.0.0 \
    --port=80 \
    --admin-port=2019 \
    --workers="${OCTANE_WORKERS:-2}" \
    --caddyfile=/etc/caddy/Caddyfile
