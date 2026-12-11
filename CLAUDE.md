# CLAUDE.md · Santo Monte

Decisiones del sitio de **Santo Monte · Café de altura y especialidad**. Mantener actualizado con cada cambio relevante. La arquitectura de referencia está en `ARQUITECTURA.md` (documento del dueño); este archivo dice cómo se aplicó aquí.

## Qué es

- Catálogo bilingüe con pedidos por **WhatsApp** (`wa.me/573028411167`). No hay pagos ni cuentas de clientes.
- Arquitectura: **Laravel 13 (`api/`) + Next.js 16 (`web/`)** en un VPS, con SQLite, panel propio e inventario por sede. Se migró desde un sitio estático en Astro (sigue en la rama `main` hasta que se una `migracion-laravel-next`).
- Dominio: `https://santomontecoffee.online` (comprado en Hostinger; DNS en Cloudflare). El Worker de Cloudflare deja de usarse: ver `DESPLIEGUE.md`.

## Decisiones del dueño

| Tema | Decisión |
|---|---|
| Presentaciones | Solo **250 g** hoy. El campo `presentaciones` admite más (p. ej. `[250, 340]`). |
| Precios | **No se muestran**: «Pregunta por el tuyo» / «Ask about yours». `precio_cop` existe en la base pero la API pública no lo devuelve. |
| Fechas | No se muestran fechas de tostión ni de lote. |
| Kits | V60 y prensa francesa **próximamente** (`proximamente = true`, categoría con `modo_vitrina = proximamente`): botón de aviso por WhatsApp, sin pedido. |
| Pedido | **Varios cafés** en una bolsa (localStorage, sin precios) y un solo mensaje a WhatsApp. Antes de enviar se consulta `/catalogo/stock` sin caché. |
| Video | Hero con video: vertical en celular y horizontal en pantallas apaisadas, una sola reproducción, póster con movimiento reducido. |
| Diseño | **Sobrio**: sin líneas, grillas ni curvas de nivel. Solo los colores de la marca, el ojo como recurso gráfico, fotos y bolsas. |
| Aprende | Página con las 6 lecciones de «La montaña no miente» y las recetas de V60 y blend (contenido fijo en código). |
| Ombligón | No se publica. |
| Idiomas | Español sin prefijo e inglés en `/en`. Los textos del catálogo tienen columna `_en`. |

## Forma de trabajo (de ARQUITECTURA.md §0)

- Código, comentarios, tablas y componentes en español. Los comentarios explican el **porqué**.
- Commits pequeños, agregando archivo por archivo (nunca `git add -A`). Revisar `git diff --cached --stat`.
- **No hacer push ni desplegar sin que el dueño lo pida.**
- Verificar antes de decir "listo": `php artisan test`, `npm run lint`, `npx tsc --noEmit` y capturas en 390 y 1280 px.
- Lo que pidan "quitar por ahora" se apaga con un interruptor, no se borra.
- Secretos solo en `.env` / `.env.local` / `.env.production`; el repo lleva los `.env.example`.

## api/ (Laravel 13, PHP 8.3, SQLite)

- `config/tienda.php`: toda la configuración propia; en el código siempre `config('tienda.*')`.
- Tablas: `categorias`, `productos` (bilingüe, ficha técnica, `bolsa`, `proximamente`, `limitado`), `categoria_producto`, `producto_medios`, `sedes`, `producto_sede` (inventario real), `avisos`.
- Público (`/api/catalogo`, `/productos/{slug}`, `/stock`, `/aviso`): solo lectura, **sin cifras de stock ni precio** (`App\Support\Serializador`).
- Panel (`/api/admin/*`): Bearer `ADMIN_TOKEN` con `hash_equals`, 120 req/min. Subidas con `POST` + `_method=PATCH`.
- Fotos → WebP (`ImageOptimizer`, conserva transparencia de las bolsas); videos → H.264 (`VideoOptimizer`, `VideoPoster`).
- Cada escritura del panel llama a `Sitio::revalidar()` → `POST web/api/revalidar`.
- Seeder `CatalogoSeeder` lee `database/seeders/datos/catalogo.json` y copia fotos desde `../assets`.
- Mensajes de validación en español: `lang/es/validation.php`.
- En local: `scripts/api-dev.sh` (límites de subida de 128 MB).

## web/ (Next.js 16, React 19, TypeScript)

- Leer `web/AGENTS.md`: Next 16 tiene cambios grandes. `cacheComponents: false` a propósito (ISR clásico con `revalidate = 60`).
- Rewrites `/api-tienda/*` y `/tienda-storage/*` → Laravel. El servidor llama directo a `API_INTERNA`.
- Tres layouts raíz: `app/(es)`, `app/(en)/en`, `app/(admin)/admin`; 404 global en `app/global-not-found.tsx` (`experimental.globalNotFound`).
- Páginas como componentes con `lang` en `src/components/paginas/`; las rutas son archivos finos.
- `src/lib/catalogo.ts` (tipos + fetch público, timeout 8 s, la portada se publica aunque la API caiga), `i18n.ts`, `marca.ts`, `contenido.ts`, `seo.ts`, `admin-api.ts`.
- Pedido: `components/carrito/` (`CarritoProvider`, `Pedido`, `SelectorPedido`). La tarjeta lleva a la ficha; desde la ficha se agrega.
- Panel: `app/(admin)/admin/*` + `components/admin/Marco.tsx`. Login `/api/admin-auth` (sha256 + timingSafeEqual, 5 intentos / 15 min). Token en localStorage 30 días.
- Estilos: CSS propio en `src/app/globals.css` (sitio) y `src/app/admin.css` (panel). Tailwind no se usa.
- Fuentes con `next/font/local` (`src/lib/fuentes.ts`). Imágenes fijas: `scripts/optimizar-estaticos.mjs` → `public/img`.
- Video del hero: `public/videos/hero-v1-{vertical,horizontal}.{webm,mp4,jpg}`. Para reemplazarlo, cambia el nombre (`hero-v2`).
- SEO: `metadatos()` con canonical + hreflang, JSON-LD (`Organization`, `WebSite`, `Product` sin `offers`, `BreadcrumbList`, `Place`, `Article`), `sitemap.ts`, `robots.ts` (bloquea `/admin` y `/api`).

## Patrones de tiendas de café aplicados (investigación de diciembre 2026)

Se revisó qué hacen las tiendas de especialidad que más venden (Onyx, Coffee Collective, Blue Tokai y guías de UX para tostadores)
y se aplicó solo lo compatible con las decisiones del dueño (sin precios, sin fechas, diseño sobrio, sin inventar datos):

- **Mismos datos en la tarjeta y en la ficha:** la tarjeta muestra perfil + notas de cata, para comparar sin entrar.
- **Foto en contexto al pasar el puntero** (`.tarjeta__foto`): solo en pantallas con puntero; en el celular `<picture>` cae en un GIF de 1 px y la foto no se descarga.
- **Guía de preparación junto al café:** `Receta.cafes` en `lib/contenido.ts` une cada receta de bitácora con sus cafés. La ficha muestra «Así lo preparamos» y la receta en Aprende enlaza a los cafés (`RecetaTarjeta`).
- **Venta cruzada:** «Del mismo monte» al final de la ficha con otros cafés del lote.
- **Compra siempre a mano en el celular:** barra fija (`.barra-pedido`) cuando el selector sale de pantalla; va en un portal a `<body>` (dentro de la ficha quedaba debajo de otras secciones) y esconde el botón flotante.
- **Pedido visible en el encabezado:** contador junto al menú (compacto en el celular: ojo + número).
- **Franja de confianza bajo el hero** solo con datos reales: finca, altura, grano entero 250 g, etiquetado a mano, pedido por WhatsApp.

Descartado por ahora (pediría datos que el dueño no ha dado): escalas de acidez/cuerpo, quiz de recomendación, suscripción, reseñas.

## Identidad visual

- Paleta: negro tierra `#0E0D0B`, verde monte `#2F3B2A`, musgo `#5E6B4E`, crema de café `#D9C3A0`, crema leche `#EFE6D6`, papel `#F7F1E6`.
- Tipografía: Archivo Condensed Black en mayúsculas (`.display`), Gloock (`.serif`), Space Mono (texto), Nothing You Could Do (`.mano`).
- Secciones separadas por bloques de color (`.seccion--negro/verde/papel/leche/crema`). Tarjetas con fondo tenue (`--velo`), sin bordes. Botones rellenos.
- El ojo: grande y tenue detrás del contenido (`.ojo-fondo`), pequeño sobre los títulos (`.marca-seccion`), en el hero y en el botón del pedido.
- Bolsas siempre completas, recortadas y con sombra.

## Rendimiento (Lighthouse móvil, build de producción en local)

Inicio 86–94 (varía entre corridas) · Aprende 90 · Ficha 87 en rendimiento; 100 en accesibilidad, buenas prácticas y SEO.
La ficha pierde puntos porque en local la bolsa pasa por el servidor de PHP de un solo hilo; en producción la sirve nginx.
Archivo no se precarga (88 KB competían con la imagen LCP). Tras cada `npm run build` hay que revalidar (lo hace `actualizar.sh`):
si no, el caché ISR puede quedar con páginas que apuntan a CSS/JS de la compilación anterior.

## Pendientes

- Contratar el VPS y desplegar (`DESPLIEGUE.md`); desconectar el Worker de Cloudflare antes de unir la rama a `main`.
- Fotos y precio de los kits cuando existan.
- Revisar las traducciones al inglés.
- Si se publican precios: devolver `precio_cop` en el `Serializador` y agregar `offers` al JSON-LD.
