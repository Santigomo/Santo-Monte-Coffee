# Arquitectura técnica — Sitio web profesional para una marca de café

> **Para la sesión de Claude que recibe este documento.**
> Vas a construir desde cero el sitio web de una marca de café de especialidad: catálogo de productos y servicios, pedidos por WhatsApp, inventario por sede y un panel de administración propio.
> Este documento describe **la arquitectura técnica** (no el diseño visual) de un proyecto real que ya está en producción y funcionando. Cada decisión que aparece aquí ya se probó, y la mayoría de las advertencias salen de errores reales.
> La sección 1 explica cómo trabajar. La 2 a la 12 son la arquitectura base. La 13 son **instructivos** para llegar a cada funcionalidad cuando el dueño la pida. La 14 son los errores conocidos y cómo evitarlos.

---

## Índice

0. [Cómo trabajar con el dueño del proyecto](#0-cómo-trabajar-con-el-dueño-del-proyecto)
1. [Plan de construcción por fases](#1-plan-de-construcción-por-fases)
2. [Stack y por qué](#2-stack-y-por-qué)
3. [Estructura del repositorio](#3-estructura-del-repositorio)
4. [Diagrama de la arquitectura](#4-diagrama-de-la-arquitectura)
5. [Base de datos](#5-base-de-datos)
6. [API (Laravel)](#6-api-laravel)
7. [Sitio público (Next.js)](#7-sitio-público-nextjs)
8. [Panel de administración](#8-panel-de-administración)
9. [Archivos subidos: fotos y videos](#9-archivos-subidos-fotos-y-videos)
10. [Caché y regeneración](#10-caché-y-regeneración)
11. [Seguridad](#11-seguridad)
12. [Despliegue, actualizaciones y respaldos](#12-despliegue-actualizaciones-y-respaldos)
13. [Instructivos de funcionalidades](#13-instructivos-de-funcionalidades)
14. [Errores conocidos y cómo evitarlos](#14-errores-conocidos-y-cómo-evitarlos)
15. [Lista de verificación antes de salir a producción](#15-lista-de-verificación-antes-de-salir-a-producción)

---

## 0. Cómo trabajar con el dueño del proyecto

- **Idioma:** español. Código, comentarios, nombres de tablas, columnas y componentes también en español (`productos`, `precio_cop`, `TarjetaProducto`). Así el dueño puede leer su propio código.
- **Los comentarios explican el *porqué*, no el *qué*.** Cada decisión no obvia lleva un comentario con la razón, como en los fragmentos de este documento. Es lo que permite que otra sesión de Claude, meses después, no deshaga algo que tenía motivo.
- **Commits: solo con lo que se pidió.** Agrega archivo por archivo (`git add <ruta>`); nunca `git add .`, `git add -A` ni `git commit -a`. Revisa `git diff --cached --stat` antes de cada commit. Si ves otros archivos modificados, avisa en vez de incluirlos.
- **No hagas push ni despliegues sin que lo pidan.** Haz commit cuando se pida y pregunta antes del push.
- **Verifica antes de decir "listo".** Levanta el sitio en local y comprueba el cambio: captura con Chrome headless en 360, 390, 430 y 1280 px de ancho cuando sea algo visual, y `npm run lint` / `php artisan test` cuando aplique.
- **Nunca borres algo que pidan "quitar por ahora".** Apágalo con un interruptor documentado (ver [13.12](#1312-apagar-una-sección-sin-borrarla)).
- **Secretos:** nunca en el código ni en el repositorio. Viven en `.env` (backend) y `.env.local` / `.env.production` (frontend), y el repo solo lleva los `.env.example`.
- **Antes de empezar, pregúntale al dueño:** nombre de la marca, ciudad, número de WhatsApp de pedidos, dominio, sedes (dirección, horario), qué categorías quiere y si ya tiene fotos y videos.

---

## 1. Plan de construcción por fases

Construye en este orden. Cada fase termina con algo que funciona de punta a punta y se puede mostrar.

| Fase | Entrega | Secciones |
|---|---|---|
| 1. Esqueleto | Repo con `api/` (Laravel) y `web/` (Next.js), los dos corriendo en local y el sitio leyendo una ruta de prueba de la API por el proxy | 2, 3, 4, 7.1 |
| 2. Catálogo | Migraciones, modelos y seeders de categorías, productos y medios; `GET /api/catalogo`; portada con el catálogo en grilla | 5, 6, 7 |
| 3. Panel | Login con contraseña → token, CRUD de categorías y productos con subida de fotos optimizadas | 8, 9 |
| 4. Pedidos | Carrito en `localStorage`, verificación de stock contra la API y mensaje a WhatsApp | 13.6 |
| 5. Sedes e inventario | Stock por sede, disponibilidad pública sin cifras, pantalla de inventario en el panel | 13.7 |
| 6. Contenido | Ficha de producto con URL propia (modal + página), aviso, preguntas frecuentes, buzón, recetas | 13.4, 13.8 – 13.11 |
| 7. Portada | Video en el hero, optimizado | 13.1 |
| 8. Caché y SEO | ISR, revalidación al guardar, metadatos Open Graph, sitemap, íconos | 10, 13.13 – 13.15 |
| 9. Producción | VPS, nginx, pm2, HTTPS, script de actualización, respaldos | 12, 15 |

---

## 2. Stack y por qué

| Capa | Tecnología | Por qué |
|---|---|---|
| API y datos | **Laravel 13** (PHP 8.3+, mejor 8.4) | ORM, migraciones, validación, rate limiting y almacenamiento de archivos listos de fábrica. Sencillo de alojar en cualquier VPS |
| Base de datos | **SQLite** en producción y en local | Un catálogo que edita una sola persona no necesita un servidor de base de datos. Es un solo archivo: el respaldo es copiarlo, y no hay contraseña de base que guardar. Si algún día hay varios editores simultáneos o mucho tráfico de escritura, se migra a PostgreSQL cambiando `DB_CONNECTION` (las migraciones son las mismas) |
| Sitio público y panel | **Next.js 16** (App Router, React 19, TypeScript) | Render del lado del servidor para SEO, ISR para servir desde caché, rutas interceptadas para fichas en modal con URL propia, y el panel en la misma app |
| Estilos | CSS propio en `globals.css` (Tailwind instalado pero opcional) | Control total y un solo lugar para el sistema visual |
| Fotos | **Intervention Image 4** (Imagick si está, GD si no) → WebP | Una foto de celular de 5–10 MB queda en 100–250 KB |
| Videos | **FFmpeg** | Recompresión H.264 al subir y pósters automáticos |
| Pedidos | **WhatsApp** (`wa.me`) | Sin pasarela de pago: el negocio cierra la venta por chat |
| Servidor | VPS Ubuntu 24.04 + **nginx** + **PHP-FPM** + **pm2** (Node) | Todo en una máquina, barato y predecible |

> ⚠️ **Next.js 16 tiene cambios grandes respecto a versiones anteriores** (por ejemplo, `middleware.ts` pasó a llamarse `proxy.ts`, y hay opciones nuevas en `next.config.ts`). Antes de escribir código de Next, **lee la guía que corresponda en `web/node_modules/next/dist/docs/`** y respeta los avisos de obsolescencia. Deja esta advertencia en un `web/AGENTS.md` para futuras sesiones.

---

## 3. Estructura del repositorio

```text
.
├── api/                         # Laravel
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── CatalogoController.php      # todo lo público, solo lectura
│   │   │   │   ├── ConsultaController.php      # buzón público (escritura con límite)
│   │   │   │   └── Admin/                      # un controlador por recurso del panel
│   │   │   └── Middleware/
│   │   │       ├── AdminToken.php              # Bearer en tiempo constante
│   │   │       ├── CorsMiddleware.php
│   │   │       └── SecurityHeaders.php
│   │   ├── Models/
│   │   │   └── Concerns/SlugUnico.php          # trait: slug único automático
│   │   ├── Providers/AppServiceProvider.php    # rate limiters
│   │   └── Support/                            # utilidades sin estado
│   │       ├── ImageOptimizer.php
│   │       ├── VideoOptimizer.php
│   │       ├── VideoPoster.php
│   │       └── Sitio.php                       # avisa al frontend que revalide
│   ├── config/tienda.php                       # TODA la config propia del negocio
│   ├── database/{migrations,seeders}/
│   ├── routes/api.php
│   ├── Dockerfile                              # opcional: para hostings con Docker
│   └── .env.example
├── web/                         # Next.js
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                        # portada (ISR)
│   │   │   ├── layout.tsx                      # recibe la ranura @modal
│   │   │   ├── globals.css
│   │   │   ├── icon.svg · favicon.ico · apple-icon.png
│   │   │   ├── producto/[slug]/page.tsx        # ficha como página completa
│   │   │   ├── receta/[slug]/page.tsx
│   │   │   ├── @modal/(.)producto/[slug]/      # la misma ficha, en modal
│   │   │   ├── @modal/default.tsx
│   │   │   ├── admin/                          # panel (login, catálogo, inventario…)
│   │   │   └── api/
│   │   │       ├── admin-auth/route.ts         # contraseña → token
│   │   │       └── revalidar/route.ts          # la API pide regenerar
│   │   ├── components/{catalogo,carrito,admin}/
│   │   ├── hooks/
│   │   └── lib/
│   │       ├── catalogo.ts                     # tipos + fetch público
│   │       ├── admin-api.ts                    # cliente del panel
│   │       ├── formato.ts                      # pesos, gramos
│   │       └── marca.ts                        # nombre, ciudad, redes, logros
│   ├── public/videos/                          # video del hero (versionado)
│   ├── next.config.ts
│   ├── AGENTS.md
│   └── .env.example
├── scripts/actualizar.sh        # despliegue en el VPS
├── README.md
└── DESPLIEGUE.md                # servidor, servicios, secretos, respaldos
```

**`.gitignore` de la raíz** (mínimo): `node_modules/`, `vendor/`, `.env`, `.env.*` con `!.env.example`, `.next/`, `*.log`, `*.zip`, `respaldo*.tar.gz`, `/recursos/` (material gráfico en crudo) y los videos originales pesados. En `api/database/.gitignore` va `*.sqlite*`. En `api/storage/app/public/.gitignore` van `*` y `!.gitignore`: **las subidas nunca entran al repo**.

---

## 4. Diagrama de la arquitectura

```text
                         ┌────────────────────────── VPS ──────────────────────────┐
Navegador ── HTTPS ──►  nginx :443                                                │
                         ├─ midominio.com ──────► Next.js :3000 (pm2)              │
                         │                         │  SSR / ISR / panel /admin     │
                         │                         │                               │
                         │                         ├─ /api-tienda/*   ─┐ rewrite   │
                         │                         └─ /tienda-storage/*┘           │
                         │                                   │                     │
                         │                          127.0.0.1:8080 (nginx, sin TLS)│
                         │                                   │                     │
                         └─ api.midominio.com ──► PHP-FPM ◄──┘  Laravel            │
                                                    │                              │
                                                    ├─ database/database.sqlite    │
                                                    └─ storage/app/public (fotos)  │
                         └─────────────────────────────────────────────────────────┘
```

Principios:

1. **El navegador nunca habla directo con la API.** Todo pasa por los rewrites de Next (`/api-tienda/*` → `BACKEND_URL/api/*`, `/tienda-storage/*` → `BACKEND_URL/storage/*`). Ventajas: no hay CORS, la URL del backend no queda expuesta, y el CDN/caché de Next absorbe las imágenes.
2. **El render del servidor llama directo a la API interna** (`API_INTERNA=http://127.0.0.1:8080/api`) sin pasar por internet ni por TLS.
3. **El dominio público de la API** (`api.midominio.com`) existe solo para lo que necesite llegar desde afuera, como webhooks. El sitio no lo usa.
4. **Dos fuentes de verdad, cada una para lo suyo:** la base de datos guarda el contenido que edita el dueño; el código guarda lo fijo del diseño (textos de la portada, video del hero, datos de la marca en `lib/marca.ts`).

---

## 5. Base de datos

### 5.1 Tablas

Convenciones: `id` autoincremental, `timestamps()`, nombres en español y en plural, un `slug` único en todo lo que tenga página pública, `orden` (entero) en todo lo que el dueño reordena, y un booleano `activo`/`activa` en vez de borrar. Los índices compuestos `(activo, orden)` corresponden a la consulta pública típica.

**`categorias`** — secciones del catálogo
| Columna | Tipo | Notas |
|---|---|---|
| nombre | string | |
| slug | string, único | ancla `#slug` en la portada |
| descripcion | text, null | |
| modo_vitrina | string, default `grid` | cómo se dibuja: `grid`, `carrusel`, `vertical`, `dos`, `bandas`… |
| padre_id | FK nullable → categorias | subcategorías ("estantes"): *Artefactos › Molinos* |
| orden | uint | |
| activa | bool | |

**`productos`** — productos físicos **y** servicios
| Columna | Tipo | Notas |
|---|---|---|
| categoria_id | FK → categorias | categoría "casa" (la principal) |
| nombre, slug | string | slug único → `/producto/{slug}` |
| descripcion | text | |
| precio_cop | ubigint | **entero en pesos**, nunca float |
| controla_stock | bool | `false` = servicio (clase, asesoría): no lleva inventario |
| stock_minimo | uint, default 3 | umbral de "últimas unidades" |
| gramos | uint | presentación |
| es_cafe | bool | habilita la ficha técnica |
| finca, productor, region, altitud_msnm, variedad, proceso, tueste | nullable | ficha técnica del café |
| notas | json | `["panela","cacao"]` |
| puntaje_sca | decimal(4,2) | |
| es_kit | bool | producto compuesto por piezas |
| ajuste_molienda | nullable | dato técnico para recetas |
| activo, destacado | bool | `destacado` = se dibuja en grande en su sección |
| orden | uint | |

**`categoria_producto`** — un producto puede aparecer en varias secciones
`categoria_id`, `producto_id`, `orden` (orden **dentro de esa sección**). Único `(categoria_id, producto_id)`.

**`producto_medios`** — galería unificada de fotos y videos
`producto_id`, `tipo` (`imagen` | `video`), `ruta` (relativa al disco `public`), `poster` (para videos), `orden`. Índice `(producto_id, orden)`. El medio con menor `orden` es la portada de la tarjeta.

**`kit_piezas`** — `producto_id`, `nombre`, `imagen`, `orden`. La tarjeta de un kit muestra un mosaico con las piezas.

**`sedes`** — `nombre`, `slug`, `direccion`, `ciudad`, `barrio`, `telefono`, `whatsapp`, `horario`, `principal` (bool), `activa`, `orden`.

**`producto_sede`** — **el inventario real**
`producto_id`, `sede_id`, `stock` (uint). Único `(producto_id, sede_id)`. El stock total de un producto es la suma de sus filas.

**`avisos`** — banda superior para anuncios
`etiqueta`, `titulo`, `texto`, `cta_texto`, `cta_url`, `activo`, `orden`.

**`recetas`** + **`receta_pasos`** — guías de preparación por método
`recetas`: nombre, slug, método, gramos de café, agua, molienda, tiempo, URL de YouTube, foto, `orden`, `activa`. `receta_pasos`: `receta_id`, texto, segundos, `orden`. Los equipos usados se relacionan con `productos`.

**`preguntas`** — preguntas frecuentes: `pregunta`, `respuesta`, `orden`, `activa`.

**`consultas`** — buzón de preguntas del público: `nombre`, `mensaje`, `contacto` (nullable), `atendida` (bool). Índice `(atendida, created_at)`.

Tablas de Laravel: `users` (no se usa para el panel), `cache`, `jobs`, `sessions`.

### 5.2 Relaciones (Eloquent)

```text
Categoria  1─N  Categoria (hijas, por padre_id)
Categoria  N─M  Producto  (categoria_producto, con orden en el pivote)
Producto   1─N  ProductoMedio
Producto   1─N  KitPieza
Producto   N─M  Sede      (producto_sede, con stock en el pivote)
Receta     1─N  RecetaPaso
```

### 5.3 Reglas de diseño de datos

- **Dinero en enteros** (`precio_cop`). Formatea solo al mostrar (`lib/formato.ts`).
- **"Servicio" no es una tabla aparte:** es un producto con `controla_stock = false`. Así comparte catálogo, carrito y ficha sin duplicar código.
- **El inventario es privado.** La API pública nunca devuelve cifras de stock: solo `agotado`, `por_acabarse` y en qué sedes **hay** (sí/no), con dirección y horario.
- **Las migraciones mueven datos, no solo esquemas.** Cuando un modelo cambia (por ejemplo, de `imagen`/`video` sueltos a `producto_medios`), la migración copia los datos existentes y su `down()` los devuelve. Nunca se pierde contenido al desplegar.
- **Para quitar una columna, primero se deja de usar en el código y del endpoint, y se borra en una migración posterior.** Así ninguna puerta escribe una columna que nadie lee.
- **Trait `SlugUnico`:** genera el slug desde el nombre al crear y le agrega un sufijo `-2`, `-3`… si ya existe.
- **Seeders:** `CatalogoSeeder` (categorías, productos y sedes de ejemplo) y `ContenidoSeeder` (aviso, preguntas, recetas). Con `php artisan migrate --seed` el proyecto arranca con contenido. Tiene que haber al menos una categoría con 3 o más productos para que se vea el carrusel.

---

## 6. API (Laravel)

### 6.1 Rutas

```php
// ── Público, solo lectura ──
Route::prefix('catalogo')->group(function () {
    Route::get('/', [CatalogoController::class, 'index']);          // categorías + productos activos
    Route::get('/stock', [CatalogoController::class, 'stock']);     // {id: disponible} — sin caché
    Route::get('/sedes', [CatalogoController::class, 'sedes']);
    Route::get('/aviso', [CatalogoController::class, 'aviso']);
    Route::get('/recetas', [CatalogoController::class, 'recetas']);
    Route::get('/recetas/{receta:slug}', [CatalogoController::class, 'receta']); // DESPUÉS de /recetas
    Route::get('/preguntas', [CatalogoController::class, 'preguntas']);
    Route::get('/productos/{producto:slug}', [CatalogoController::class, 'show']); // por SLUG
});

// ── Público, escritura limitada ──
Route::post('/consultas', [ConsultaController::class, 'store'])->middleware('throttle:consultas');

// ── Panel ──
Route::middleware(['throttle:admin-api', 'admin.token'])->prefix('admin')->group(function () {
    // Rutas de palabra fija ANTES que '{producto}', o "resumen" se toma como id → 404
    Route::get('productos/resumen', ...);
    Route::post('productos/reordenar', ...);
    Route::get('productos', ...);  Route::post('productos', ...);
    Route::get('productos/{producto}', ...);
    Route::patch('productos/{producto}', ...);     // FormData + _method=PATCH si hay archivos
    Route::delete('productos/{producto}', ...);
    Route::patch('productos/{producto}/stock', ...);
    // categorías, sedes, aviso, recetas, preguntas, consultas: mismo patrón,
    // cada uno con su POST {recurso}/reordenar
});

Route::options('{any}', fn () => response('', 204))->where('any', '.*'); // preflight CORS
```

Convenciones:
- **Lo público se resuelve por `slug`; el panel, por `id`.**
- **Reordenar** = `POST {recurso}/reordenar` con `{ ids: [3,1,2] }`; el controlador asigna `orden` según la posición en una transacción.
- **Subidas con PATCH:** PHP no lee `multipart/form-data` en PATCH. El panel manda `POST` con `_method=PATCH` dentro del FormData y Laravel lo enruta a la ruta PATCH.
- **Respuestas JSON** con `JsonResource` o arrays armados en el controlador. Las URLs de archivos salen absolutas (`asset('storage/...')`) y el frontend las reescribe a `/tienda-storage/...` (ver [7.2](#72-lectura-de-datos)).
- **Validación** con `$request->validate([...])` en cada endpoint de escritura. Archivos: `mimes:jpg,jpeg,png,webp,gif|max:...` para imágenes y `mimetypes:video/mp4,video/quicktime,video/webm|max:131072` para videos.
- **Después de cada escritura del panel**, llama a `Sitio::revalidar()` (ver [10](#10-caché-y-regeneración)).

### 6.2 `config/tienda.php`

Toda la configuración propia se lee con `config('tienda.*')`, **nunca con `env()` dentro del código**: en producción se corre `php artisan config:cache` y desde ahí `env()` devuelve `null` fuera de `config/`.

```php
return [
    'admin_token'       => env('ADMIN_TOKEN'),
    'consultas_correo'  => env('CONSULTAS_CORREO', ''),     // vacío = solo se guardan en la base
    'timezone'          => env('TIENDA_TIMEZONE', 'America/Bogota'),
    'sitio_url'         => rtrim((string) env('SITIO_URL', ''), '/'),
    'revalidar_secreto' => env('REVALIDAR_SECRETO'),
    'max_image_px'      => (int) env('MAX_IMAGE_PX', 1800),
    'image_quality'     => (int) env('IMAGE_QUALITY', 87),
    'image_driver'      => env('IMAGE_DRIVER', 'auto'),     // auto | gd | imagick
    'ffmpeg'            => env('FFMPEG_PATH', 'ffmpeg'),
    'max_video_px'      => (int) env('MAX_VIDEO_PX', 720),
    'video_crf'         => (int) env('VIDEO_CRF', 30),
    'cors_origins'      => array_values(array_filter(array_map('trim',
                              explode(',', (string) env('CORS_ALLOWED_ORIGINS', ''))))),
];
```

### 6.3 Middleware y límites

- `bootstrap/app.php`: `prepend(CorsMiddleware)`, `append(SecurityHeaders)` y alias `admin.token` → `AdminToken`.
- `AppServiceProvider::boot()`:
  ```php
  RateLimiter::for('admin-api', fn (Request $r) => Limit::perMinute(120)->by($r->ip()));
  RateLimiter::for('consultas', fn (Request $r) => [
      Limit::perMinute(3)->by($r->ip()),
      Limit::perDay(20)->by($r->ip()),
  ]);
  ```

### 6.4 `.env` del backend (variables clave)

```dotenv
APP_ENV=production
APP_DEBUG=false                 # NUNCA true en producción
APP_URL=https://api.midominio.com
APP_LOCALE=es
DB_CONNECTION=sqlite
SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
ADMIN_TOKEN=                    # php -r "echo bin2hex(random_bytes(32));"
CORS_ALLOWED_ORIGINS=https://midominio.com,https://www.midominio.com
SITIO_URL=https://midominio.com
REVALIDAR_SECRETO=              # el MISMO valor que en el frontend
MAX_IMAGE_PX=1800
IMAGE_QUALITY=87
# FFMPEG_PATH=/usr/bin/ffmpeg
CONSULTAS_CORREO=
```

---

## 7. Sitio público (Next.js)

### 7.1 `next.config.ts`

```ts
const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8001";

const nextConfig: NextConfig = {
  experimental: {
    // Sin esto las subidas del panel fallan "a veces": el proxy corta el cuerpo
    // a los 10 MB y Laravel recibe media petición → 500 a los 30 s.
    proxyClientMaxBodySize: "140mb",   // un poco por encima del límite de PHP/nginx (128 MB)
    proxyTimeout: 300_000,             // FFmpeg en un núcleo tarda más de 30 s
  },
  async rewrites() {
    return [
      { source: "/api-tienda/:path*",     destination: `${BACKEND}/api/:path*` },
      { source: "/tienda-storage/:path*", destination: `${BACKEND}/storage/:path*` },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ]},
      // Las subidas tienen nombre hasheado: una subida nueva es una URL nueva.
      { source: "/tienda-storage/:path*", headers: [{ key: "Cache-Control",
          value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" }]},
      // Video del hero: sin esto sale con max-age=0 y se baja completo en cada visita.
      { source: "/videos/:path*", headers: [{ key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=604800" }]},
    ];
  },
  // Las imágenes ya salen del backend en WebP y redimensionadas.
  images: { remotePatterns: [], unoptimized: true },
};
```

### 7.2 Lectura de datos

`lib/catalogo.ts` concentra **los tipos de TypeScript y todas las llamadas públicas**:

```ts
// En el servidor, directo a la API interna; en el navegador, por el proxy.
const BASE = typeof window === "undefined"
  ? process.env.API_INTERNA ?? "http://localhost:8001/api"
  : "/api-tienda";

async function pedir<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  const controlador = new AbortController();
  const corte = setTimeout(() => controlador.abort(), 8000);   // timeout: nunca colgar el render
  try {
    const res = await fetch(`${BASE}${ruta}`, { ...opciones, signal: controlador.signal });
    if (!res.ok) throw new Error(`${ruta}: ${res.status}`);
    return res.json();
  } finally { clearTimeout(corte); }
}

/** Las URLs absolutas de Laravel pasan por el proxy de Next. */
export const urlArchivo = (url?: string | null) =>
  url ? url.replace(/^https?:\/\/[^/]+\/storage\//, "/tienda-storage/") : null;

export const getCatalogo = () => pedir<Categoria[]>("/catalogo", { next: { revalidate: 60 } } as RequestInit);
export const getStock    = () => pedir<Record<string, boolean>>("/catalogo/stock", { cache: "no-store" });
```

En `page.tsx`, **la página se publica aunque la API esté caída**:

```ts
export const revalidate = 60;

export default async function Inicio() {
  const [categorias, aviso, recetas, preguntas] = await Promise.all([
    getCatalogo().catch(() => [] as Categoria[]),
    getAviso().catch(() => null),
    getRecetas().catch(() => [] as Receta[]),
    getPreguntas().catch(() => [] as Pregunta[]),
  ]);
  // …
}
```

### 7.3 Componentes y estado

- **Componentes de servidor por defecto.** `"use client"` solo donde hay interacción: carrito, carrusel, modal, formularios y animaciones que dependen del scroll.
- **El catálogo se dibuja según `modo_vitrina`.** Un componente `Catalogo` recorre las categorías y elige `Vitrina` (grilla), `Carrusel`, `Destacado` o `BandaServicio`. Una regla útil: con menos de 3 productos, el carrusel cae a grilla.
- **Datos de la marca** en `lib/marca.ts` (nombre, oficio, ciudad, redes, logros), importados donde haga falta. Nunca repitas el nombre de la marca escrito a mano.
- **Estado global** solo para el carrito (`CarritoProvider` con Context + `localStorage`). Nada de Redux ni Zustand.
- **Animaciones al entrar en pantalla:** un hook `useRevelado` con IntersectionObserver que pone `data-visible="si"`; el CSS (`.revelar`) hace el resto. Siempre respeta `prefers-reduced-motion`.

### 7.4 `.env.local` / `.env.production` del frontend

```dotenv
BACKEND_URL=http://127.0.0.1:8080         # destino de los rewrites (servidor)
API_INTERNA=http://127.0.0.1:8080/api     # render del servidor
NEXT_PUBLIC_WHATSAPP=57XXXXXXXXXX         # formato wa.me: sin +, sin espacios
ADMIN_PASSWORD=                           # contraseña del panel (nunca llega al navegador)
ADMIN_TOKEN=                              # IDÉNTICO al del backend
REVALIDAR_SECRETO=                        # IDÉNTICO al del backend
NEXT_PUBLIC_SITIO_URL=https://midominio.com   # para las imágenes de Open Graph
```

> Next lee las variables **al compilar**. Cambiar una en producción exige `npm run build` y reiniciar.

---

## 8. Panel de administración

### 8.1 Autenticación (sin usuarios ni sesiones)

Es un negocio con un solo administrador: alcanza con **una contraseña que se cambia por un token**.

```text
/admin/login ── POST {password} ──► /api/admin-auth (Next, servidor)
                                       ├─ compara con ADMIN_PASSWORD (sha256 + timingSafeEqual)
                                       ├─ máx. 5 intentos fallidos por IP cada 15 min → 429
                                       └─ responde { token: ADMIN_TOKEN }
Panel ── Authorization: Bearer <token> ──► /api-tienda/admin/*  ──► AdminToken (hash_equals)
```

- La contraseña **nunca** viaja al backend ni queda en el código del navegador.
- El token se guarda en `localStorage` con fecha de vencimiento (por ejemplo, 30 días). Con `sessionStorage` se borra al cerrar la pestaña y el dueño, que administra desde el celular, tendría que entrar cada vez.
- `lib/admin-api.ts` agrega el header a cada llamada y, **ante un 401, borra el token y manda al login**.
- `admin/layout.tsx` protege todas las rutas del panel: sin token válido redirige a `/admin/login`. También agrega su propio `apple-touch-icon` para que el panel se pueda "instalar" en la pantalla de inicio del celular.

### 8.2 Pantallas

| Ruta | Qué administra |
|---|---|
| `/admin` | Resumen: productos agotados, por acabarse y consultas sin atender |
| `/admin/catalogo` | Categorías (crear, reordenar arrastrando, `modo_vitrina`, subcategorías) y productos (formulario con galería, ficha técnica, kit, categorías extra, destacado) |
| `/admin/inventario` | Tabla producto × sede para editar el stock en línea |
| `/admin/sedes` | Sedes: dirección, horario, principal |
| `/admin/aviso` | Banda de anuncios |
| `/admin/recetas` | Recetas con sus pasos |
| `/admin/preguntas` | Preguntas frecuentes, y el buzón de consultas del público |

### 8.3 Patrones del panel

- **Formularios con archivos:** `FormData`, con `_method=PATCH` al editar. Muestra el progreso de subida: los videos tardan.
- **Reordenar:** arrastrar y soltar (HTML5 drag and drop o `@dnd-kit`) y, al soltar, `POST /reordenar` con los ids en el nuevo orden.
- **Errores visibles:** el mensaje de validación de Laravel (422) se muestra junto al campo. Nunca un "Error" genérico.
- **Pensado para celular:** el dueño administra desde el teléfono. Usa campos grandes, una sola columna y tablas con desplazamiento horizontal dentro de su propio contenedor.

---

## 9. Archivos subidos: fotos y videos

### 9.1 Almacenamiento

- Disco `public` de Laravel → `storage/app/public`, enlazado con `php artisan storage:link`.
- Nombres aleatorios (`Str::random(40)`): nunca se repite una URL, y por eso se puede cachear de forma agresiva.
- En la base se guarda **la ruta relativa**; la URL se arma al responder.
- **Al borrar o reemplazar un medio, se borra también el archivo** (y su póster).

### 9.2 `ImageOptimizer`

Para JPEG, PNG y WebP: reduce el lado más largo a `max_image_px`, convierte a WebP con calidad `image_quality` y lo guarda. Los GIF se guardan tal cual (pueden ser animados). **Si algo falla, se guarda el original:** mejor una imagen pesada que una subida rota.

Puntos clave:
- Imagick si está instalado (decodifica fuera de la memoria de PHP). Si no, GD.
- **Con GD, antes de abrir la imagen, sube el `memory_limit` de esa petición:** GD necesita unos 5,5 bytes por píxel. Una foto de 50 megapíxeles con el límite de fábrica de 128 MB provoca un error fatal que ningún `try/catch` atrapa. Calcula `ancho × alto × 5.5 + 64 MB`, con un tope de 768 MB; por encima, lanza una excepción normal y guarda el original.

### 9.3 `VideoOptimizer` y `VideoPoster`

```bash
ffmpeg -y -v error -i entrada \
  -an \                                   # sin audio: el sitio los reproduce silenciados
  -c:v libx264 -crf 30 -preset veryfast \ # veryfast: amable con un VPS de 1 núcleo
  -vf "scale='min(720,iw)':-2" \          # nunca agranda
  -movflags +faststart \                  # empieza a reproducirse antes de bajar completo
  salida-opt.mp4
```
Solo se usa la versión comprimida **si quedó más liviana** que el original. Timeout de 180 s. Si FFmpeg no está o falla, se guarda el original y queda un aviso en el log.

Póster: `ffmpeg -ss 0.1 -i video -frames:v 1 -vf "scale='min(720,iw)':-2" -q:v 4 poster.jpg` (0,1 s para evitar el primer cuadro negro).

### 9.4 Límites de subida (los tres tienen que coincidir)

| Dónde | Valor |
|---|---|
| PHP (`php.ini` o `conf.d/uploads.ini`) | `upload_max_filesize = 128M`, `post_max_size = 128M`, `max_execution_time = 300` |
| nginx | `client_max_body_size 128m;` |
| Next (proxy) | `proxyClientMaxBodySize: "140mb"` |

---

## 10. Caché y regeneración

```text
Visita ──► Next (página ISR, revalidate = 60 s) ──► sirve desde caché
                    ▲
                    │ revalidatePath("/")
Panel guarda ──► Laravel ──► Sitio::revalidar() ──POST /api/revalidar (X-Revalidar-Secreto)──┘
```

- **ISR de 60 s:** una ráfaga de visitas produce cerca de una petición por minuto al backend.
- **Revalidación al guardar:** sin ella, el dueño cambia un precio, recarga, no ve el cambio y lo vuelve a cambiar. `Sitio::revalidar()` envía un POST con timeout de 4 s, una sola vez por proceso, y nunca hace fallar la operación (es *best-effort*).
- **`/api/revalidar`** en Next valida el header contra `REVALIDAR_SECRETO` y llama a `revalidatePath("/")`. Si cambias algo que tiene página propia, revalida también `/producto/[slug]`.
- **Lo que nunca va en caché:** `/catalogo/stock`, que se consulta justo antes de enviar el pedido.

---

## 11. Seguridad

- **Panel:** contraseña en el servidor de Next con límite de intentos, token comparado en tiempo constante en los dos lados (`timingSafeEqual` y `hash_equals`) y rate limit de 120 peticiones por minuto en la API de administración.
- **Escritura pública:** solo el buzón, limitado a 3 por minuto y 20 por día por IP, con validación de longitud (`mensaje` máx. ~2000 caracteres).
- **Cabeceras:** `SecurityHeaders` en Laravel (nosniff, SAMEORIGIN, Referrer-Policy y HSTS bajo HTTPS) y `headers()` en Next.
- **CORS:** solo los orígenes de `CORS_ALLOWED_ORIGINS`; en local se permite `localhost` automáticamente.
- **`APP_DEBUG=false`** en producción: con `true` se filtran trazas y secretos.
- **`.npmrc` con `ignore-scripts=true`** en cada proyecto con npm: evita que un paquete ejecute código al instalarse.
- **Archivos `.env` con permisos `600`** en el servidor, y una copia de los secretos fuera del proyecto (por ejemplo, `/root/secretos/`).
- **Validar el tipo real del archivo** (`getMimeType()`, no la extensión) antes de procesarlo.
- **Datos de clientes:** las consultas del buzón y los respaldos contienen datos personales. Nunca van al repositorio.

---

## 12. Despliegue, actualizaciones y respaldos

### 12.1 Servidor (VPS Ubuntu 24.04, todo en una máquina)

Paquetes: `nginx`, `php8.3-fpm` (o 8.4) con `php-sqlite3 php-gd php-intl php-mbstring php-xml php-zip php-curl` (e `imagick` si se puede), `composer`, Node 20+ LTS, `pm2`, `ffmpeg`, `certbot` y `git`.

```text
/var/www/sitio
├── api/   ← PHP-FPM (www-data)
└── web/   ← pm2: "sitio-web" (next start -p 3000)
```

**nginx** (tres bloques):
1. `midominio.com` y `www` → `proxy_pass http://127.0.0.1:3000;` con `client_max_body_size 128m;` y `proxy_read_timeout 300s;`.
2. `api.midominio.com` → `root /var/www/sitio/api/public;` con PHP-FPM y TLS.
3. `127.0.0.1:8080`, **sin TLS y solo local** → la misma API, para los rewrites de Next y el render del servidor.

**HTTPS:** `certbot --nginx -d midominio.com -d www.midominio.com -d api.midominio.com`. La renovación es automática con `certbot.timer`; pruébala con `certbot renew --dry-run`.

**Servicios a vigilar:** `systemctl status nginx php8.3-fpm`, `pm2 status`. Logs: `pm2 logs sitio-web --lines 50` y `tail -50 api/storage/logs/laravel.log`.

### 12.2 `scripts/actualizar.sh` (despliegue en un comando)

```bash
#!/usr/bin/env bash
set -e                                   # corta a la primera falla: el servicio viejo sigue arriba
D=/var/www/sitio; cd "$D"
git pull --ff-only

cd "$D/api"                              # PRIMERO la API: migrar antes de que el sitio pida columnas nuevas
composer install --no-dev --optimize-autoloader -q
php artisan migrate --force
php artisan config:cache -q              # SIEMPRE: si no, sirve la configuración vieja sin avisar
php artisan route:cache -q
chown -R www-data:www-data storage bootstrap/cache database
systemctl restart php8.3-fpm

cd "$D/web"
npm ci --no-audit --no-fund --silent
npm run build
pm2 restart sitio-web --update-env

sleep 4                                  # verificación
curl -fsS -o /dev/null -w "api  %{http_code}\n" http://127.0.0.1:8080/up
curl -fsS -o /dev/null -w "web  %{http_code}\n" http://127.0.0.1:3000/
```

Se usa así: `ssh root@IP '/var/www/sitio/scripts/actualizar.sh'`.

### 12.3 Respaldos

Lo único irrecuperable es **la base y las subidas**:

```bash
ssh root@IP "tar czf /tmp/respaldo.tar.gz -C /var/www/sitio/api database/database.sqlite storage/app/public"
scp root@IP:/tmp/respaldo.tar.gz ./respaldo-$(date +%F).tar.gz
ssh root@IP "rm /tmp/respaldo.tar.gz"
```

> En **PowerShell** de Windows no uses `ssh ... > archivo.tar.gz`: la redirección `>` convierte la salida a texto y corrompe el archivo comprimido. Usa los dos pasos con `scp`.

Para restaurar: descomprímelo en el mismo lugar, corre `chown -R www-data:www-data database storage` y luego `php artisan migrate` por si el código es más nuevo que el respaldo. Automatízalo con un cron diario que guarde los últimos 7 respaldos fuera del servidor.

### 12.4 Alternativa con Docker o PaaS

El `api/Dockerfile` (php:8.4-cli + ffmpeg + extensiones) sirve para Render, Railway o App Runner, y `web/` se despliega en Vercel. **Ojo:** en hostings sin disco persistente, `storage/app/public` y la base SQLite **se borran en cada despliegue**. Ahí hay que usar PostgreSQL y un almacenamiento S3-compatible (disco `s3` de Laravel). Por eso el VPS es la opción recomendada para este tamaño de negocio.

---

## 13. Instructivos de funcionalidades

### 13.1 Video en el hero (portada), bien optimizado

**Decisión:** el video del hero **va en `web/public/videos/` y en el repositorio, no en el panel.** Es parte fija del diseño, no contenido que cambie seguido, y desde ahí `next.config.ts` le pone caché larga.

**1. Material de origen.** Pídele al dueño el video **sin comprimir**, en la mayor calidad posible, con la cámara fija y la exposición bloqueada. Guárdalo en `/recursos/` (ignorado por git).

**2. Dos cortes, no uno.** Un video vertical a pantalla completa en un computador se recorta "por donde caiga". Haz:
- **vertical** 720×1280 para celulares;
- **horizontal** 1280×720 para pantallas apaisadas, recortado a mano para que el sujeto (la taza) quede en su franja.

**3. Codificar** (sin audio, 30 fps, `yuv420p`):

```bash
# Recorte y escala (ejemplo horizontal; ajusta crop=ancho:alto:x:y a la toma)
ffmpeg -i original.mov -vf "crop=iw:iw*9/16:0:(ih-iw*9/16)/2,scale=1280:720,fps=30" -an -c:v prores_ks -profile:v 3 maestro-h.mov

# MP4 H.264 (respaldo para Safari): CRF 20–24; bájalo a 18 si se notan bloques en la crema
ffmpeg -i maestro-h.mov -an -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p \
       -profile:v high -movflags +faststart hero-horizontal.mp4

# WebM VP9 en dos pasadas (más liviano, va primero)
ffmpeg -y -i maestro-h.mov -an -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 -pass 1 -f null NUL   # en Linux/macOS: /dev/null
ffmpeg    -i maestro-h.mov -an -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 -pass 2 hero-horizontal.webm

# Póster: el cuadro que se ve mientras baja el video (o siempre, con movimiento reducido)
ffmpeg -ss 0.1 -i hero-horizontal.mp4 -frames:v 1 -q:v 3 hero-horizontal.jpg
```
Borra los archivos `ffmpeg2pass-0.log*` que deja la segunda pasada (pesan varios MB y no van al repo).

**Objetivo de peso:** **1–3 MB por archivo**. Si se pasa, recorta la duración, sube el CRF o baja la resolución, en ese orden.

**4. Marcado:**

```tsx
const APAISADA = "(min-aspect-ratio: 1/1)";

<picture className="hero-fondo">
  <source media={APAISADA} srcSet="/videos/hero-horizontal.jpg" />
  <img src="/videos/hero-vertical.jpg" alt="" fetchPriority="high" />
</picture>

<video className="hero-video" autoPlay muted playsInline preload="auto" tabIndex={-1} aria-hidden="true">
  <source media={APAISADA} src="/videos/hero-horizontal.webm" type="video/webm" />
  <source media={APAISADA} src="/videos/hero-horizontal.mp4"  type="video/mp4" />
  <source src="/videos/hero-vertical.webm" type="video/webm" />
  <source src="/videos/hero-vertical.mp4"  type="video/mp4" />
</video>
```
- `muted` + `playsInline` son **obligatorios** para el autoplay en iOS.
- El póster va debajo, como fondo: nunca un rectángulo negro mientras carga.
- Si algún navegador ignora `media` en `<source>` de video, elige la fuente con JavaScript (`matchMedia(APAISADA)`) y asigna `video.src`.
- **Reproducción una sola vez** (sin `loop`), si el video termina en un buen cuadro: un bucle a pantalla completa gasta batería mientras la persona lee el catálogo. Al terminar (`ended`), queda quieto en el último cuadro.
- **`prefers-reduced-motion`:** se oculta el video y queda el póster.
- **Caché:** el bloque `/videos/:path*` de `next.config.ts`. Si reemplazas el video, **cámbiale el nombre** (`hero-v2-...`) para que nadie vea el viejo desde su caché.

**5. Verifica:** captura en 390×844 y 1280×800, revisa en DevTools → Network que el celular baje **solo** el archivo vertical, y prueba con datos móviles lentos (Throttling: Fast 4G).

### 13.2 Imágenes estáticas del sitio (retratos, fondos)

1. Recibe la foto original. Puede traer metadatos C2PA o EXIF pesados.
2. Redúcela a ~1200 px de ancho (el doble del tamaño máximo en pantalla) en JPEG con calidad ~84 y entrelazado. Con PHP-GD:
   ```bash
   php -r '$i=imagecreatefromjpeg("in.jpg"); $o=imagescale($i,1200,-1,IMG_BICUBIC); imageinterlace($o,true); imagejpeg($o,"web/public/retrato.jpg",84);'
   ```
   Al recodificar se eliminan los metadatos. Objetivo: menos de 250 KB.
3. Usa `next/image` con `fill`, `sizes` correctos y `objectPosition` ajustado para que el sujeto quede dentro del recuadro (por ejemplo, `"center 35%"`). **Verifica el encuadre con capturas en celular y escritorio.**
4. Usa un nombre descriptivo (`retrato-barista.jpg`, no `img5.jpg`) y un `alt` que describa la foto real.

### 13.3 Fotos y videos de productos desde el panel

Ya está resuelto con `ImageOptimizer`, `VideoOptimizer` y `VideoPoster` (sección 9). En el frontend:
- La tarjeta muestra el primer medio. Un video en la tarjeta se reproduce **solo cuando está en pantalla** (IntersectionObserver) y en silencio, y se pausa al salir. Limita cuántos videos corren a la vez.
- La galería de la ficha es un scroll nativo con `scroll-snap`, sin librerías.
- Si la foto no tiene la proporción del recuadro, pon detrás la misma imagen ampliada y desenfocada (`filter: blur(26px)`) como relleno: así no quedan franjas vacías.

### 13.4 Ficha de producto con URL propia (modal + página)

Objetivo: al tocar una tarjeta se abre la ficha **encima del catálogo** (sin recargar), pero la URL cambia a `/producto/{slug}`, que se puede copiar y compartir. Si alguien abre ese enlace directamente, ve la ficha como página completa.

1. `app/producto/[slug]/page.tsx`: la página completa, con `generateMetadata` (título, descripción y Open Graph con la foto).
2. `app/@modal/(.)producto/[slug]/page.tsx`: **ruta interceptada** que dibuja la misma ficha dentro de un modal.
3. `app/@modal/default.tsx` → `return null`.
4. `layout.tsx` recibe `{ children, modal }` y dibuja los dos.
5. La tarjeta usa `<Link href={`/producto/${slug}`} scroll={false}>`. **Tiene que ser un enlace, no un botón**: sin enlace no hay navegación que interceptar.
6. El modal se cierra con `router.back()`, con Escape y al tocar el fondo, y bloquea el scroll del cuerpo mientras está abierto.
7. Para que toda la tarjeta sea clickeable sin anidar enlaces, estira el enlace con un `::after` absoluto (`inset: 0`).

> Lee la guía de *Intercepting Routes* y *Parallel Routes* en `node_modules/next/dist/docs/` antes de implementarlo: cambia entre versiones.

### 13.5 Carrusel horizontal de productos

- Scroll nativo: `display:flex; overflow-x:auto; scroll-snap-type:x mandatory`, cada ítem con `scroll-snap-align:start` y la barra oculta (`scrollbar-width:none`). Así funcionan gratis el dedo, la rueda, el teclado y la inercia.
- Flechas que llaman a `scrollBy({ left: ±clientWidth*0.85, behavior:"smooth" })`. Se **deshabilitan** al llegar al borde, no se esconden (si desaparecen, la otra flecha se mueve justo cuando la vas a tocar).
- Vuelve a medir con `ResizeObserver` (rotación del teléfono).
- **En celular: 3 tarjetas completas y un cuarto de la siguiente** (el pedazo visible avisa que la fila se desliza):
  ```css
  @media (max-width: 640px) {
    .tira-item { flex-basis: calc((100% - 3 * 10px) / 3.25); }   /* 10px = gap */
    /* y achica tipografía, relleno y sello SOLO dentro de .tira-item */
  }
  ```
- Con menos de 3 productos, muestra una grilla.

### 13.6 Carrito y pedido por WhatsApp

1. `CarritoProvider` (Context): las líneas `{id, nombre, precio, cantidad, variante?}` se guardan en `localStorage`. **Léelo en un `useEffect`**, no durante el render, porque en el servidor no existe y rompe la hidratación. Envuelve el acceso en `try/catch`: en modo privado puede estar bloqueado.
2. La barra flotante muestra la cantidad y el total, y un botón "Enviar pedido".
3. **Antes de abrir WhatsApp, consulta `GET /catalogo/stock` sin caché.** Si algo se agotó mientras el catálogo estaba abierto, avisa y quítalo del carrito.
4. Arma el mensaje y ábrelo:
   ```ts
   const texto = [
     "Hola, quiero hacer este pedido:",
     ...lineas.map(l => `• ${l.cantidad} × ${l.nombre} — $${pesos(l.precio * l.cantidad)}`),
     `Total: $${pesos(total)}`,
   ].join("\n");
   window.open(`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank");
   ```
5. La tarjeta **no agrega al carrito**: lleva a la ficha, donde se ven la ficha técnica y la disponibilidad, y desde ahí se agrega.
6. Un botón flotante de WhatsApp para consultas generales, con un mensaje distinto.

### 13.7 Inventario por sede

- El stock vive en `producto_sede`; `productos.stock` no se usa (o se calcula).
- Público: `agotado` = suma 0; `por_acabarse` = suma ≤ `stock_minimo`; por sede, solo **sí o no**, con dirección y horario. **Nunca la cifra.**
- Panel: tabla producto × sede editable, `PATCH productos/{id}/stock` con `{sede_id: cantidad}`.
- Los servicios (`controla_stock = false`) no aparecen en el inventario y nunca se agotan.
- Una sede sin unidades **se muestra apagada, no se esconde**: saber dónde no hay evita un viaje en vano.

### 13.8 Banda de aviso

- Una fila editable desde el panel (`etiqueta`, `titulo`, `texto`, CTA y `activo`).
- Si el visitante la cierra, no la vuelve a ver. Guarda la marca en `localStorage` **con un hash del texto, no con el id**: el panel edita siempre la misma fila, así que un aviso nuevo reutilizaría el id y quien cerró el anterior nunca vería el nuevo.

### 13.9 Buzón de preguntas

- Formulario público (nombre + mensaje) → `POST /api/consultas` con throttle `consultas`.
- Se guarda en `consultas`. Si `CONSULTAS_CORREO` está configurado, también se envía un correo (`Mail::to(...)->send(...)`); si no, queda solo en el panel.
- Panel: lista, marcar atendida y borrar.
- Agrega un campo trampa oculto (honeypot): si llega lleno, responde 200 sin guardar.

### 13.10 Preguntas frecuentes

CRUD con `orden`. Público: un acordeón con `<details><summary>` (accesible y sin JavaScript). Agrega el JSON-LD `FAQPage` (ver 13.14).

### 13.11 Recetas

- `recetas` + `receta_pasos` con slug → `/receta/{slug}`, modal igual que el producto (13.4).
- Temporizador por pasos en el cliente (los segundos de cada paso), con una calculadora que escala gramos de café y agua según las tazas.
- Video de YouTube **con carga diferida**: muestra la miniatura (`https://i.ytimg.com/vi/{id}/hqdefault.jpg`) y cambia al iframe `youtube-nocookie.com` solo cuando se toca.
- Relación con productos: "equipo usado", con enlace a su ficha.

### 13.12 Apagar una sección sin borrarla

Cuando el dueño pida "quitar por ahora":

```tsx
// La cortina de entrada está APAGADA por ahora: se pidió que el sitio abra
// directo en la portada. No se borró nada —el componente y sus estilos siguen
// intactos—: para volver a mostrarla basta con poner esto en `true`.
const MOSTRAR_INTRO = false;
// …
{MOSTRAR_INTRO && <Intro />}
```
Nunca borres el componente, sus estilos ni sus archivos.

### 13.13 Ícono del sitio (favicon)

Convenciones de archivo de Next en `src/app/` (se detectan solas, sin tocar código):
- `icon.svg`: vectorial, nítido a cualquier tamaño. Usa el logo de la marca **sobre un fondo de color** (un cuadro redondeado) para que se vea en pestañas claras y oscuras.
- `favicon.ico`: 16, 32 y 48 px, para navegadores viejos y para Google en los resultados.
- `apple-icon.png`: 180×180, **sin esquinas redondeadas** (iOS las redondea).

Para generar los PNG desde el SVG, renderízalo con Chrome headless (CDP `Page.captureScreenshot` con fondo transparente). El `.ico` puede llevar los PNG embebidos directamente. Simplifica el dibujo a 16 px: quita los detalles finos.

### 13.14 SEO

- `metadata` en `layout.tsx` (título con plantilla `%s · Marca`, descripción, `metadataBase: new URL(NEXT_PUBLIC_SITIO_URL)`, `openGraph`, `twitter`, `lang="es"`).
- `generateMetadata` en `/producto/[slug]` y `/receta/[slug]`, con la foto como `og:image` en **URL absoluta**. Sin `NEXT_PUBLIC_SITIO_URL`, las vistas previas de WhatsApp e Instagram salen sin imagen.
- `app/sitemap.ts` (portada + cada producto y receta activos) y `app/robots.ts` (bloquea `/admin`).
- JSON-LD: `LocalBusiness`/`CafeOrCoffeeShop` (sedes, horario, teléfono) en la portada, `Product` con `Offer` (precio en COP y disponibilidad) en cada ficha y `FAQPage` en preguntas.
- Un solo `<h1>` por página, encabezados en orden y `alt` reales.

### 13.15 Animación de entrada (cortina) y animaciones en general

- Si se hace con CSS: una capa `position:fixed; inset:0; z-index` alta, con la animación de salida terminando en `visibility:hidden` con `animation-fill-mode: both`. Así, **si el JavaScript falla, la cortina se va igual** y nadie queda encerrado.
- Todos los tiempos en múltiplos de una sola variable (`--beat`) para acelerar o frenar toda la animación cambiando un número.
- Con un video en vez de CSS: muéstrala **una vez por sesión** (`sessionStorage`), con un tiempo máximo de espera de carga. Si el video tarda, se salta.
- Con `prefers-reduced-motion: reduce` → `display:none`.
- Para algo realista (líquido, vertido), las formas CSS/SVG no alcanzan: usa un video real filmado en cenital a 60 fps, o un render 3D.

### 13.16 Agregar una entidad nueva de punta a punta (receta general)

1. Migración (+ `down()`), modelo con `$fillable`, `$casts` y relaciones.
2. Seeder con datos de ejemplo.
3. Endpoint público en `CatalogoController` (solo campos públicos) + endpoints del panel en `Admin/XxxAdminController` con validación y `Sitio::revalidar()`.
4. Rutas en `api.php` (palabras fijas antes de `{param}`).
5. Tipo TypeScript y función `getXxx()` en `lib/catalogo.ts`; funciones del panel en `lib/admin-api.ts`.
6. Componente público y pantalla en `/admin/...` con entrada en el menú del panel.
7. Verificar en local, lint y commit solo con esos archivos.

---

## 14. Errores conocidos y cómo evitarlos

| Síntoma | Causa | Solución |
|---|---|---|
| Las subidas del panel fallan "a veces" con 500 a los 30 s | El proxy de Next corta el cuerpo a los 10 MB | `experimental.proxyClientMaxBodySize` y `proxyTimeout` (7.1) |
| 413 o 422 al subir un video | Límites de PHP/nginx en sus valores de fábrica | 128M en los tres lugares (9.4) |
| Error fatal al subir una foto de celular grande | GD sin memoria (128 MB) | Subir `memory_limit` por petición antes de decodificar (9.2) |
| En producción la configuración devuelve `null` | `env()` usado fuera de `config/` + `config:cache` | Siempre `config('tienda.*')` |
| `GET admin/productos/resumen` → 404 | La ruta `{producto}` declarada antes | Rutas de palabra fija primero |
| El PATCH con archivos llega vacío | PHP no lee multipart en PATCH | `POST` + `_method=PATCH` |
| El panel recibe 401 en todo | `ADMIN_TOKEN` distinto en los dos `.env` | Copiar el mismo valor y recompilar el frontend |
| Un cambio del panel tarda 1 minuto en verse | ISR sin revalidación | `Sitio::revalidar()` + `REVALIDAR_SECRETO` igual en los dos lados |
| Cambié una variable del frontend y no hace nada | Next la lee al compilar | `npm run build` + `pm2 restart --update-env` |
| Error de hidratación del carrito | `localStorage` leído durante el render | Leerlo en `useEffect` |
| Las vistas previas de WhatsApp salen sin foto | `og:image` relativa | `NEXT_PUBLIC_SITIO_URL` + `metadataBase` |
| El hero se baja completo en cada visita | `/videos` sin `Cache-Control` | Bloque de `headers()` (7.1) |
| El video no arranca solo en iPhone | Le faltan `muted`/`playsInline` | Agregarlos siempre |
| El respaldo `.tar.gz` llega corrupto (Windows) | La redirección `>` de PowerShell | `scp` en dos pasos (12.3) |
| Las imágenes aparecen "modificadas" en git sin que nadie las tocara | La herramienta de copia inyectó metadatos C2PA | No incluirlas en el commit; `git checkout -- <ruta>` para restaurarlas |
| Las subidas desaparecen en cada despliegue | Hosting sin disco persistente | VPS, o S3 + PostgreSQL (12.4) |
| El sitio en vivo sirve una ruta o configuración vieja | Cachés de Laravel sin reconstruir | `config:cache` y `route:cache` en **cada** despliegue |
| `ffmpeg2pass-0.log.mbtree` de 5 MB en el repo | Residuo del VP9 en dos pasadas | Borrarlo; agregar `ffmpeg2pass*` al `.gitignore` |

---

## 15. Lista de verificación antes de salir a producción

**Backend**
- [ ] `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY` única (`php artisan key:generate`)
- [ ] `ADMIN_TOKEN` largo y aleatorio, idéntico en los dos `.env`
- [ ] `REVALIDAR_SECRETO` idéntico en los dos lados, y `SITIO_URL` correcta
- [ ] `CORS_ALLOWED_ORIGINS` con los dominios reales
- [ ] `php artisan migrate --force`, `storage:link`, `config:cache`, `route:cache`
- [ ] Permisos: `chown -R www-data:www-data storage bootstrap/cache database`
- [ ] FFmpeg instalado (`ffmpeg -version`) y límites de subida de 128M en PHP y nginx

**Frontend**
- [ ] `.env.production` completo (incluye `NEXT_PUBLIC_WHATSAPP` **real** y `NEXT_PUBLIC_SITIO_URL`)
- [ ] `ADMIN_PASSWORD` propia del dueño, guardada también en `/root/secretos/`
- [ ] `npm run build` sin errores, `npm run lint` limpio
- [ ] El sitio carga sin la API (prueba apagando PHP-FPM): se ve la portada, no un error

**Infraestructura**
- [ ] HTTPS en los dominios y `certbot renew --dry-run` correcto
- [ ] `pm2 save` + `pm2 startup` (para que Next arranque solo tras un reinicio)
- [ ] Respaldo diario automático fuera del servidor, y una restauración probada al menos una vez
- [ ] `scripts/actualizar.sh` probado de punta a punta

**Producto**
- [ ] Probado en 360, 390, 430 y 1280 px de ancho
- [ ] Pedido de prueba por WhatsApp de punta a punta, incluido un producto agotado
- [ ] Vista previa de un producto compartido por WhatsApp, con foto
- [ ] Panel probado desde el celular del dueño: crear producto con foto y video, ajustar stock y ver el cambio en el sitio en segundos
- [ ] Favicon, `robots.txt`, `sitemap.xml` y Lighthouse (rendimiento y SEO > 90 en móvil)
- [ ] `README.md` (cómo correrlo en local) y `DESPLIEGUE.md` (servidor, servicios, secretos y respaldos) escritos
