#!/usr/bin/env bash
# Despliegue en el VPS en un comando:  ssh root@IP '/var/www/santo-monte/scripts/actualizar.sh'
# set -e: corta a la primera falla, y el servicio viejo sigue arriba.
set -e
D=/var/www/santo-monte
cd "$D"
git pull --ff-only

# PRIMERO la API: migrar antes de que el sitio pida columnas nuevas.
cd "$D/api"
composer install --no-dev --optimize-autoloader -q
php artisan migrate --force
php artisan config:cache -q   # SIEMPRE: si no, sirve la configuración vieja sin avisar
php artisan route:cache -q
chown -R www-data:www-data storage bootstrap/cache database
systemctl restart php8.3-fpm

cd "$D/web"
npm ci --no-audit --no-fund --silent
npm run build
pm2 restart santo-monte-web --update-env

# Mientras se compilaba, el servidor viejo pudo regenerar páginas ISR que apuntan a
# archivos de la compilación anterior (CSS/JS en 404). Se regeneran todas con la nueva.
sleep 3
SECRETO=$(grep -E '^REVALIDAR_SECRETO=' "$D/web/.env.production" | cut -d= -f2-)
curl -fsS -o /dev/null -X POST -H "X-Revalidar-Secreto: $SECRETO" http://127.0.0.1:3000/api/revalidar || echo "aviso: no se pudo revalidar"

sleep 4 # verificación
curl -fsS -o /dev/null -w "api  %{http_code}\n" http://127.0.0.1:8080/up
curl -fsS -o /dev/null -w "web  %{http_code}\n" http://127.0.0.1:3000/
