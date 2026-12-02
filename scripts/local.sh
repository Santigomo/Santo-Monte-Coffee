#!/usr/bin/env bash
# Levanta Santo Monte en tu computador con un solo comando (Mac o Linux).
#   Sitio: http://localhost:3001   Panel: http://localhost:3001/admin   API: http://localhost:8002
# Usa los puertos 3001 y 8002 para no chocar con otro proyecto en 3000/8000.
# La primera vez instala dependencias y crea la base con los cafés; después solo arranca.
# Para cambiar los puertos: PUERTO_WEB=3005 PUERTO_API=8005 scripts/local.sh
set -e

PUERTO_WEB="${PUERTO_WEB:-3001}"
PUERTO_API="${PUERTO_API:-8002}"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"

falta() { echo "✗ Falta $1. $2"; exit 1; }
command -v php >/dev/null || falta "PHP 8.3+" "Instálalo con Laravel Herd: https://herd.laravel.com"
command -v composer >/dev/null || falta "Composer" "Viene con Laravel Herd: https://herd.laravel.com"
command -v node >/dev/null || falta "Node.js 22" "Descárgalo en https://nodejs.org"

# Cambia (o agrega) una variable en un archivo .env sin tocar las demás.
poner() {
  local archivo="$1" clave="$2" valor="$3"
  if grep -qE "^${clave}=" "$archivo"; then
    php -r '$f=$argv[1];$k=$argv[2];$v=$argv[3];file_put_contents($f,preg_replace("/^".preg_quote($k,"/")."=.*$/m","$k=$v",file_get_contents($f)));' "$archivo" "$clave" "$valor"
  else
    printf '%s=%s\n' "$clave" "$valor" >> "$archivo"
  fi
}
leer() { grep -E "^$2=" "$1" | head -1 | cut -d= -f2-; }

# Si el puerto ya lo usa otro proyecto, se avisa en vez de fallar a mitad de camino.
for puerto in "$PUERTO_WEB" "$PUERTO_API"; do
  if php -r 'exit(@fsockopen("127.0.0.1", (int) $argv[1]) ? 0 : 1);' "$puerto"; then
    echo "✗ El puerto $puerto ya está en uso (¿otro proyecto abierto?)."
    echo "  Ciérralo o elige otros: PUERTO_WEB=3005 PUERTO_API=8005 bash scripts/local.sh"
    exit 1
  fi
done

echo "→ API (Laravel)"
cd "$RAIZ/api"
# Se revisa un archivo concreto, no la carpeta: una instalación interrumpida deja la carpeta a medias.
[ -f vendor/autoload.php ] || composer install --no-interaction
if [ ! -f .env ]; then
  cp .env.example .env
  php artisan key:generate -q
fi
# Claves compartidas con el sitio: se generan una sola vez.
[ -n "$(leer .env ADMIN_TOKEN)" ] || poner .env ADMIN_TOKEN "$(php -r 'echo bin2hex(random_bytes(32));')"
[ -n "$(leer .env REVALIDAR_SECRETO)" ] || poner .env REVALIDAR_SECRETO "$(php -r 'echo bin2hex(random_bytes(24));')"
poner .env APP_URL "http://localhost:${PUERTO_API}"
poner .env SITIO_URL "http://localhost:${PUERTO_WEB}"
poner .env CORS_ALLOWED_ORIGINS "http://localhost:${PUERTO_WEB}"
php artisan config:clear -q
if [ ! -f database/database.sqlite ]; then
  touch database/database.sqlite
  php artisan migrate --seed --force   # crea las tablas y carga los 5 cafés con sus fotos
else
  php artisan migrate --force -q
fi
[ -e public/storage ] || php artisan storage:link -q

echo "→ Sitio (Next.js)"
cd "$RAIZ/web"
[ -f node_modules/next/package.json ] || npm install --no-audit --no-fund
[ -f .env.local ] || cp .env.example .env.local
poner .env.local BACKEND_URL "http://localhost:${PUERTO_API}"
poner .env.local API_INTERNA "http://localhost:${PUERTO_API}/api"
poner .env.local NEXT_PUBLIC_SITIO_URL "http://localhost:${PUERTO_WEB}"
poner .env.local ADMIN_TOKEN "$(leer "$RAIZ/api/.env" ADMIN_TOKEN)"
poner .env.local REVALIDAR_SECRETO "$(leer "$RAIZ/api/.env" REVALIDAR_SECRETO)"
[ -n "$(leer .env.local ADMIN_PASSWORD)" ] || poner .env.local ADMIN_PASSWORD "monte-local"

# La API corre en segundo plano y se apaga junto con el sitio (Ctrl + C).
cd "$RAIZ/api/public"
php -d upload_max_filesize=128M -d post_max_size=128M -d memory_limit=512M \
  -S "127.0.0.1:${PUERTO_API}" -t . ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php \
  > "$RAIZ/api/storage/logs/servidor-local.log" 2>&1 &
PID_API=$!
trap 'kill $PID_API 2>/dev/null' EXIT

echo
echo "  Sitio:  http://localhost:${PUERTO_WEB}"
echo "  Inglés: http://localhost:${PUERTO_WEB}/en"
echo "  Panel:  http://localhost:${PUERTO_WEB}/admin  (contraseña: $(leer "$RAIZ/web/.env.local" ADMIN_PASSWORD))"
echo "  Para apagar todo: Ctrl + C"
echo
cd "$RAIZ/web"
npx next dev -p "$PUERTO_WEB"
