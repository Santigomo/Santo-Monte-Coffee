# Despliegue · Santo Monte

El sitio ya no es estático: necesita un servidor con PHP (la API) y Node (el sitio Next). Por eso **Cloudflare Workers ya no sirve para este proyecto**. La opción recomendada es un VPS pequeño con Ubuntu 24.04, donde todo corre en una sola máquina.

> Cloudflare se puede seguir usando como **DNS y CDN** del dominio (nube naranja) apuntando al VPS. Lo que deja de usarse es el Worker `santo-monte-coffee`: desconéctalo de GitHub o bórralo antes de unir esta rama a `main`, o fallará en cada push.

## 1. Servidor

Un VPS de 1 vCPU y 1–2 GB de RAM alcanza (Hetzner, DigitalOcean, Vultr, Hostinger VPS; unos 5–10 USD al mes).

```bash
apt update && apt install -y nginx git ffmpeg certbot python3-certbot-nginx \
  php8.3-fpm php8.3-sqlite3 php8.3-gd php8.3-intl php8.3-mbstring php8.3-xml php8.3-zip php8.3-curl
```

```bash
curl -fsSL https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer
```

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt install -y nodejs && npm i -g pm2
```

Opcional, para fotos grandes: `apt install -y php8.3-imagick` (decodifica fuera de la memoria de PHP).

## 2. Código

```bash
mkdir -p /var/www && cd /var/www && git clone https://github.com/Santigomo/Santo-Monte-Coffee.git santo-monte
```

`assets/` viaja en el repositorio: el seeder copia de ahí las fotos iniciales.

### API (Laravel)

```bash
cd /var/www/santo-monte/api && composer install --no-dev --optimize-autoloader && cp .env.example .env
```

Edita `api/.env`:

```dotenv
APP_ENV=production
APP_DEBUG=false                       # NUNCA true en producción
APP_URL=https://api.santomontecoffee.online
ADMIN_TOKEN=                          # php -r "echo bin2hex(random_bytes(32));"
REVALIDAR_SECRETO=                    # otro valor aleatorio
SITIO_URL=https://santomontecoffee.online
CORS_ALLOWED_ORIGINS=https://santomontecoffee.online,https://www.santomontecoffee.online
```

```bash
php artisan key:generate && touch database/database.sqlite && php artisan migrate --seed --force
```

```bash
php artisan storage:link && php artisan config:cache && php artisan route:cache
```

```bash
chown -R www-data:www-data storage bootstrap/cache database && chmod 600 .env
```

Límites de subida: copia `deploy/php-uploads.ini` a `/etc/php/8.3/fpm/conf.d/99-santo-monte.ini` y reinicia `systemctl restart php8.3-fpm`.

### Sitio (Next.js)

```bash
cd /var/www/santo-monte/web && cp .env.example .env.production
```

Edita `web/.env.production`:

```dotenv
BACKEND_URL=http://127.0.0.1:8080
API_INTERNA=http://127.0.0.1:8080/api
NEXT_PUBLIC_WHATSAPP=573028411167
NEXT_PUBLIC_SITIO_URL=https://santomontecoffee.online
ADMIN_PASSWORD=                       # la contraseña del panel que vas a usar
ADMIN_TOKEN=                          # IDÉNTICO al de api/.env
REVALIDAR_SECRETO=                    # IDÉNTICO al de api/.env
```

```bash
chmod 600 .env.production && npm ci && npm run build
```

```bash
pm2 start npm --name santo-monte-web -- start -- -p 3000 && pm2 save && pm2 startup
```

> Next lee las variables **al compilar**. Si cambias una, vuelve a correr `npm run build` y `pm2 restart santo-monte-web --update-env`.

Guarda una copia de los dos `.env` fuera del proyecto, por ejemplo en `/root/secretos/`.

## 3. nginx y HTTPS

```bash
cp /var/www/santo-monte/deploy/nginx-santo-monte.conf /etc/nginx/sites-available/santo-monte
```

```bash
ln -s /etc/nginx/sites-available/santo-monte /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx
```

En el DNS (Cloudflare) crea registros **A** de `santomontecoffee.online`, `www` y `api` con la IP del VPS. Luego:

```bash
certbot --nginx -d santomontecoffee.online -d www.santomontecoffee.online -d api.santomontecoffee.online
```

La renovación es automática; pruébala con `certbot renew --dry-run`. Si usas el proxy de Cloudflare (nube naranja), pon el modo SSL en **Full (strict)**.

## 4. Actualizar

Desde tu computador:

```bash
ssh root@IP '/var/www/santo-monte/scripts/actualizar.sh'
```

El script baja el código, migra la base, reconstruye las cachés de Laravel, compila el sitio, reinicia los servicios y comprueba que respondan.

## 5. Respaldos

Lo único irrecuperable es la base y las fotos subidas:

```bash
ssh root@IP "tar czf /tmp/respaldo.tar.gz -C /var/www/santo-monte/api database/database.sqlite storage/app/public"
```

```bash
scp root@IP:/tmp/respaldo.tar.gz ./respaldo-$(date +%F).tar.gz && ssh root@IP "rm /tmp/respaldo.tar.gz"
```

En PowerShell de Windows no uses `ssh ... > archivo.tar.gz`: corrompe el archivo. Usa los dos pasos con `scp`.

Para restaurar: descomprime en el mismo lugar, `chown -R www-data:www-data database storage` y `php artisan migrate`. Conviene un cron diario que guarde los últimos 7 respaldos fuera del servidor.

## 6. Vigilar

```bash
systemctl status nginx php8.3-fpm && pm2 status
```

```bash
pm2 logs santo-monte-web --lines 50
```

```bash
tail -50 /var/www/santo-monte/api/storage/logs/laravel.log
```
