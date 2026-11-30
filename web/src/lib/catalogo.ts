/**
 * Tipos y todas las lecturas PÚBLICAS de la API.
 * En el servidor se llama directo a la API interna; en el navegador, por el proxy de Next.
 */

export type Lang = "es" | "en";

export interface Medio {
  id: number;
  tipo: "imagen" | "video";
  url: string | null;
  poster: string | null;
  alt: string | null;
  alt_en: string | null;
}

export interface Producto {
  id: number;
  slug: string;
  nombre: string;
  nombre_en: string | null;
  proceso: "lavado" | "natural" | "honey" | null;
  perfil: string | null;
  perfil_en: string | null;
  para_ti_si: string | null;
  para_ti_si_en: string | null;
  notas: string[];
  notas_en: string[];
  presentaciones: number[];
  es_cafe: boolean;
  es_kit: boolean;
  proximamente: boolean;
  limitado: boolean;
  destacado: boolean;
  bolsa: string | null;
  portada: Medio | null;
  agotado: boolean;
  por_acabarse: boolean;
}

export interface ProductoDetalle extends Producto {
  titular: string | null;
  titular_en: string | null;
  descripcion: string | null;
  descripcion_en: string | null;
  finca: string | null;
  productor: string | null;
  region: string | null;
  altitud_msnm: number | null;
  puntaje_sca: number | null;
  medios: Medio[];
  categoria: Pick<Categoria, "id" | "nombre" | "nombre_en" | "slug"> | null;
  actualizado: string | null;
}

export interface Categoria {
  id: number;
  nombre: string;
  nombre_en: string | null;
  slug: string;
  descripcion: string | null;
  descripcion_en: string | null;
  modo_vitrina: "grid" | "carrusel" | "proximamente";
  productos: Producto[];
}

export interface Aviso {
  id: number;
  etiqueta: string | null;
  texto: string;
  texto_en: string | null;
  cta_texto: string | null;
  cta_texto_en: string | null;
  cta_url: string | null;
}

const BASE =
  typeof window === "undefined" ? (process.env.API_INTERNA ?? "http://localhost:8001/api") : "/api-tienda";

async function pedir<T>(ruta: string, opciones?: RequestInit & { next?: { revalidate?: number } }): Promise<T> {
  const controlador = new AbortController();
  const corte = setTimeout(() => controlador.abort(), 8000); // nunca colgar el render
  try {
    const res = await fetch(`${BASE}${ruta}`, { ...opciones, signal: controlador.signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`${ruta}: ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(corte);
  }
}

/** Las URLs absolutas de Laravel pasan por el proxy de Next. */
export const urlArchivo = (url?: string | null): string | null =>
  url ? url.replace(/^https?:\/\/[^/]+\/storage\//, "/tienda-storage/") : null;

/** Reescribe las URLs de archivos de un objeto completo (bolsa, portada, medios). */
function conUrls<T extends Producto>(p: T): T {
  const medio = (m: Medio | null) => (m ? { ...m, url: urlArchivo(m.url), poster: urlArchivo(m.poster) } : null);
  const salida: T = { ...p, bolsa: urlArchivo(p.bolsa), portada: medio(p.portada) };
  if ("medios" in p) (salida as unknown as ProductoDetalle).medios = (p as unknown as ProductoDetalle).medios.map((m) => medio(m)!);
  return salida;
}

export async function getCatalogo(): Promise<Categoria[]> {
  const cats = await pedir<Categoria[]>("/catalogo", { next: { revalidate: 60 } });
  return cats.map((c) => ({ ...c, productos: c.productos.map(conUrls) }));
}

export async function getProducto(slug: string): Promise<ProductoDetalle | null> {
  try {
    return conUrls(await pedir<ProductoDetalle>(`/catalogo/productos/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } }));
  } catch (e) {
    if (e instanceof Error && e.message.endsWith(": 404")) return null;
    throw e;
  }
}

export const getAviso = () => pedir<Aviso | null>("/catalogo/aviso", { next: { revalidate: 60 } });

/** Sin caché: se consulta justo antes de enviar el pedido. */
export const getStock = () => pedir<Record<string, boolean>>("/catalogo/stock", { cache: "no-store" });

/** Texto en el idioma pedido, con respaldo en español. */
export function tr(es: string | null | undefined, en: string | null | undefined, lang: Lang): string {
  return (lang === "en" ? en || es : es) ?? "";
}
