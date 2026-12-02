# web/ · Santo Monte (Next.js 16)

Sitio público (español en `/`, inglés en `/en`) y panel en `/admin`. Cómo correrlo: ver el [`README.md`](../README.md) de la raíz.

- Lee `AGENTS.md` antes de tocar código: Next 16 cambió APIs (por ejemplo `proxy.ts` en lugar de middleware y `params` como Promise).
- Modelo de caché clásico: ISR con `revalidate = 60` y `revalidatePath` desde `/api/revalidar`. `cacheComponents` está apagado a propósito.
- El navegador nunca habla directo con Laravel: todo pasa por los rewrites `/api-tienda/*` y `/tienda-storage/*` de `next.config.ts`.
- Hay tres layouts raíz: `(es)`, `(en)/en` y `(admin)/admin`. La 404 de rutas inexistentes es `app/global-not-found.tsx`.
