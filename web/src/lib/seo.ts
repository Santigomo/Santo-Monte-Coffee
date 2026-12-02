import type { Metadata } from "next";
import type { Lang } from "./catalogo";
import { t } from "./i18n";
import { MARCA } from "./marca";

/** Metadatos de una página con canonical, hreflang y Open Graph en URL absoluta. */
export function metadatos({ lang, titulo, descripcion, ruta, alterna, imagen = "/og.jpg", tipo = "website" }: {
  lang: Lang; titulo?: string; descripcion?: string; ruta: string; alterna: string; imagen?: string | null; tipo?: "website" | "article";
}): Metadata {
  const tx = t(lang);
  const es = lang === "es" ? ruta : alterna;
  const en = lang === "en" ? ruta : alterna;
  const tituloFinal = titulo ? `${titulo} · ${MARCA.nombre}` : `${MARCA.nombre} · ${tx.descriptor}`;
  return {
    metadataBase: new URL(MARCA.sitioUrl),
    title: { absolute: tituloFinal },
    description: descripcion ?? tx.descripcion,
    alternates: { canonical: ruta, languages: { "es-CO": es, en, "x-default": es } },
    openGraph: {
      type: tipo,
      siteName: MARCA.nombre,
      title: tituloFinal,
      description: descripcion ?? tx.descripcion,
      url: ruta,
      locale: lang === "es" ? "es_CO" : "en_US",
      images: [{ url: imagen ?? "/og.jpg" }],
    },
    twitter: { card: "summary_large_image", title: tituloFinal, description: descripcion ?? tx.descripcion, images: [imagen ?? "/og.jpg"] },
  };
}
