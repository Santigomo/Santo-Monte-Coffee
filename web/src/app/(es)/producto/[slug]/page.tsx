import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Producto } from "@/components/paginas/Producto";
import { getCatalogo, getProducto, tr, type Lang } from "@/lib/catalogo";
import { nombreCompleto, rutaProducto } from "@/lib/i18n";
import { metadatos } from "@/lib/seo";

export const revalidate = 60;
const LANG: Lang = "es";

/** Prerenderiza las fichas conocidas; las nuevas se generan en la primera visita. */
export async function generateStaticParams() {
  const categorias = await getCatalogo().catch(() => []);
  return categorias.flatMap((c) => c.productos).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProducto(slug).catch(() => null);
  if (!p) return {};
  const nombre = nombreCompleto(tr(p.nombre, p.nombre_en, "es"), p.proceso, "es");
  const notas = (LANG === "en" && p.notas_en.length ? p.notas_en : p.notas).join(", ").toLowerCase();
  return metadatos({
    lang: "es",
    titulo: nombre,
    descripcion: LANG === "es"
      ? `${nombre}, café de especialidad de ${p.finca ?? "Finca Anaya"} (${p.region ?? "Pitalito, Huila"}). Notas de ${notas}. Pídelo por WhatsApp.`
      : `${nombre}, specialty coffee from ${p.finca ?? "Finca Anaya"} (${p.region ?? "Pitalito, Huila"}). Notes of ${notas}. Order on WhatsApp.`,
    ruta: rutaProducto(slug, "es"),
    alterna: rutaProducto(slug, "en"),
    // Vista previa al compartir: la foto del café (URL absoluta vía metadataBase).
    imagen: p.medios.find((m) => m.tipo === "imagen")?.url ?? p.bolsa,
  });
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [producto, categorias] = await Promise.all([getProducto(slug), getCatalogo().catch(() => [])]);
  if (!producto) notFound();
  return <Producto producto={producto} lang="es" otros={categorias.flatMap((c) => c.productos)} />;
}
