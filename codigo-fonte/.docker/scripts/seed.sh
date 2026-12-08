#!/usr/bin/env bash
set -e
echo "[seed] Populando banco..."
php artisan db:seed
echo "[seed] Concluído."
