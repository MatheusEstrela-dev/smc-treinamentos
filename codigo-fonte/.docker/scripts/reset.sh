#!/usr/bin/env bash
set -e
echo "[reset] Resetando banco (drop + migrate + seed)..."
php artisan migrate:fresh --seed --force
echo "[reset] Concluído."
