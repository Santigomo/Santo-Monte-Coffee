# api/ · Santo Monte (Laravel 13)

API del sitio de Santo Monte. Lee primero `../CLAUDE.md` (decisiones del proyecto) y `../ARQUITECTURA.md`.

- Configuración propia en `config/tienda.php`; en el código usa `config('tienda.*')`, nunca `env()`.
- Lo público se resuelve por `slug`; el panel, por `id`. Rutas de palabra fija antes que `{param}`.
- La API pública nunca devuelve cifras de stock ni precios (decisión del dueño).
- Después de cada escritura del panel llama a `App\Support\Sitio::revalidar()`.
- Fotos: `App\Support\ImageOptimizer` (WebP). Videos: `VideoOptimizer` y `VideoPoster`.
- Pruebas: `php artisan test`.
