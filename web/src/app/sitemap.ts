import type { MetadataRoute } from "next";
import { getCatalogo } from "@/lib/catalogo";
import { rutaProducto, rutas } from "@/lib/i18n";
import { MARCA } from "@/lib/marca";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (ruta: string) => `${MARCA.sitioUrl}${ruta === "/" ? "" : ruta}` || MARCA.sitioUrl;
  const par = (es: string, en: string, prioridad: number) => [
    { url: u(es), priority: prioridad, alternates: { languages: { "es-CO": u(es), en: u(en) } } },
    { url: u(en), priority: prioridad - 0.1, alternates: { languages: { "es-CO": u(es), en: u(en) } } },
  ];
  const productos = (await getCatalogo().catch(() => [])).flatMap((c) => c.productos);
  return [
    ...par(rutas.inicio.es, rutas.inicio.en, 1),
    ...par(rutas.origen.es, rutas.origen.en, 0.7),
    ...par(rutas.aprende.es, rutas.aprende.en, 0.7),
    ...productos.flatMap((p) => par(rutaProducto(p.slug, "es"), rutaProducto(p.slug, "en"), 0.9)),
  ];
}
