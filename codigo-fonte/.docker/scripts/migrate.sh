#!/usr/bin/env bash
set -e
echo "[migrate] Rodando migrations..."
php artisan migrate --force
echo "[migrate] Concluído."
