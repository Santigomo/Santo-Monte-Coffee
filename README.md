# Santo Monte · Café de altura y especialidad

Sitio web de Santo Monte: catálogo bilingüe (español/inglés), pedidos por WhatsApp de uno o varios cafés, inventario por sede y un panel para administrarlo todo desde el celular.

| Carpeta | Qué es |
|---|---|
| `api/` | API en **Laravel 13** con SQLite: catálogo, inventario, fotos y panel |
| `web/` | Sitio público y panel en **Next.js 16** |
| `assets/` | Material original de la marca (fotos, logos, textos) |
| `deploy/` | Configuración de nginx y PHP para el servidor |
| `scripts/` | `api-dev.sh` (API en local) y `actualizar.sh` (despliegue) |

Decisiones del proyecto: [`CLAUDE.md`](./CLAUDE.md). Arquitectura de referencia: [`ARQUITECTURA.md`](./ARQUITECTURA.md). Servidor: [`DESPLIEGUE.md`](./DESPLIEGUE.md).

---

## Correr en local

### Con un solo comando (recomendado)

Con PHP 8.3+, Composer y Node 22 instalados (Laravel Herd trae PHP y Composer), desde la raíz del proyecto:

```bash
bash scripts/local.sh
```

La primera vez instala todo, crea la base con los cafés y genera las claves. Después solo arranca.
Sitio en <http://localhost:3001>, panel en <http://localhost:3001/admin> (contraseña `monte-local`, se cambia en `web/.env.local`).
Usa los puertos 3001 y 8002 para no chocar con otro proyecto; para otros: `PUERTO_WEB=3005 PUERTO_API=8005 bash scripts/local.sh`.
En Windows, córrelo desde Git Bash. Para apagar todo: Ctrl + C.

### Paso a paso

Requisitos: PHP 8.3+ (con sqlite, gd, intl, mbstring), Composer, Node 22 y FFmpeg (opcional, para videos subidos desde el panel).

### 1. API

```bash
cd api && composer install && cp .env.example .env && php artisan key:generate
```

En `api/.env` completa `ADMIN_TOKEN` y `REVALIDAR_SECRETO` con valores aleatorios:

```bash
php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
```

```bash
touch database/database.sqlite && php artisan migrate --seed && php artisan storage:link
```

El seeder crea los 5 cafés del Lote 1 y los 2 kits "próximamente", con sus fotos optimizadas desde `assets/`.

```bash
cd .. && scripts/api-dev.sh
```

La API queda en <http://localhost:8001>. Se usa este script en lugar de `php artisan serve` porque sube el límite de subida de PHP a 128 MB (con el de fábrica, 2 MB, las fotos de celular fallan).

### 2. Sitio

En otra terminal:

```bash
cd web && npm install && cp .env.example .env.local
```

En `web/.env.local` pon `ADMIN_TOKEN` y `REVALIDAR_SECRETO` **idénticos** a los de `api/.env`, y una `ADMIN_PASSWORD` para el panel.

```bash
npm run dev
```

- Sitio: <http://localhost:3000> (inglés en `/en`)
- Panel: <http://localhost:3000/admin>

### Pruebas

```bash
cd api && php artisan test
```

```bash
cd web && npm run lint && npx tsc --noEmit
```

---

## Editar el catálogo (panel)

Todo se hace en `/admin`, también desde el celular. Se puede agregar a la pantalla de inicio como una app.

| Pantalla | Para qué |
|---|---|
| **Resumen** | Cafés agotados y por acabarse |
| **Productos** | Crear, editar, ordenar y ocultar cafés. Textos en español e inglés, notas, presentaciones, bolsa recortada, fotos y videos (se optimizan solos) |
| **Inventario** | Bolsas por sede. En el sitio nunca se ven las cifras, solo "Últimas bolsas" o "Agotado" |
| **Categorías** | Secciones de la portada. "Próximamente" muestra productos sin pedido (como los kits) |
| **Sedes** | Lugares donde se guardan bolsas |
| **Aviso** | Banda superior para anuncios |

Al guardar, el sitio se actualiza en segundos. Para esconder un café sin borrarlo, desmarca **Visible en el sitio**.

**Precios:** no se publican (decisión del dueño). El sitio dice "Pregunta por el tuyo" y el precio se confirma por WhatsApp.

## Contenido fijo del diseño

Lo que no cambia seguido vive en el código de `web/`:

| Qué | Dónde |
|---|---|
| Textos de la interfaz (ES/EN) | `web/src/lib/i18n.ts` |
| Datos de la marca, WhatsApp, finca | `web/src/lib/marca.ts` |
| Lecciones y recetas | `web/src/lib/contenido.ts` |
| Video del hero | `web/public/videos/hero-v1-*` (si lo cambias, usa un nombre nuevo: `hero-v2-…`) |
| Fotos fijas | `web/scripts/optimizar-estaticos.mjs` las genera en `web/public/img/` desde `assets/` |

## Desplegar

Ver [`DESPLIEGUE.md`](./DESPLIEGUE.md). Resumen: VPS con Ubuntu, nginx, PHP-FPM y pm2. Para actualizar:

```bash
ssh root@IP '/var/www/santo-monte/scripts/actualizar.sh'
```
