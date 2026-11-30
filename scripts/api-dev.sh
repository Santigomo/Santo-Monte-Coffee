#!/usr/bin/env bash
# Levanta la API en local con los mismos límites de subida que producción (128 MB).
# `php artisan serve` usa los límites de fábrica de PHP (2 MB) y las fotos de celular fallan.
set -e
cd "$(dirname "$0")/../api/public"  # el router de Laravel usa el directorio actual como raíz pública
exec php -d upload_max_filesize=128M -d post_max_size=128M -d memory_limit=512M -d max_execution_time=300 \
  -S 127.0.0.1:${PUERTO:-8001} -t . ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php
