import type { NextConfig } from "next";

// Destino de los rewrites: la API Laravel (en producción, nginx local sin TLS).
const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8001";

const nextConfig: NextConfig = {
  // Modelo de caché clásico (ISR con `revalidate` + revalidatePath): es el que
  // documenta ARQUITECTURA.md y el más predecible para un catálogo que se edita
  // desde el panel. Cache Components queda apagado a propósito.
  cacheComponents: false,
  experimental: {
    // Sin esto las subidas del panel fallan "a veces": el proxy corta el cuerpo
    // a los 10 MB y Laravel recibe media petición → 500 a los 30 s.
    proxyClientMaxBodySize: "140mb", // un poco por encima del límite de PHP/nginx (128 MB)
    proxyTimeout: 300_000, // FFmpeg en un núcleo tarda más de 30 s
    // Hay tres layouts raíz (es, en, panel): la 404 de rutas inexistentes vive en global-not-found.
    globalNotFound: true,
  },
  async rewrites() {
    // El navegador nunca habla directo con la API: sin CORS y sin exponer su URL.
    return [
      { source: "/api-tienda/:path*", destination: `${BACKEND}/api/:path*` },
      { source: "/tienda-storage/:path*", destination: `${BACKEND}/storage/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Las subidas tienen nombre aleatorio: una subida nueva es una URL nueva.
      {
        source: "/tienda-storage/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" }],
      },
      // Video del hero: sin esto sale con max-age=0 y se baja completo en cada visita.
      // Si se reemplaza, se le cambia el nombre (hero-v2-…).
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
      { source: "/marca/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
  // Las imágenes ya salen del backend en WebP y redimensionadas, y las fijas
  // se optimizan con scripts/optimizar-estaticos.mjs.
  images: { unoptimized: true },
};

export default nextConfig;
