import type { ReactNode } from "react";
import { CarritoProvider } from "@/components/carrito/CarritoProvider";
import { Pedido } from "@/components/carrito/Pedido";
import { Revelador } from "./Revelador";
import { JsonLd } from "./JsonLd";
import type { Lang } from "@/lib/catalogo";
import { clasesFuentes } from "@/lib/fuentes";
import { t } from "@/lib/i18n";
import { MARCA } from "@/lib/marca";
import "@/app/globals.css";

/**
 * Marco común de los layouts raíz de español e inglés: <html lang>, fuentes,
 * pedido y animaciones. El encabezado y el pie los pone cada página, porque
 * necesitan la URL de la misma página en el otro idioma.
 */
export function Marco({ lang, children }: { lang: Lang; children: ReactNode }) {
  const organizacion = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${MARCA.sitioUrl}/#organizacion`,
    name: MARCA.nombre,
    slogan: t(lang).descriptor,
    url: `${MARCA.sitioUrl}/`,
    logo: `${MARCA.sitioUrl}/marca/logo-vertical-oscuro.svg`,
    sameAs: [`https://www.instagram.com/${MARCA.instagram}/`],
    contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: `+${MARCA.whatsapp}`, availableLanguage: ["es", "en"] },
  };
  return (
    <html lang={lang === "es" ? "es-CO" : "en"} className={`${clasesFuentes} sin-js`}>
      <body>
        <a href="#contenido" className="boton saltar">{t(lang).saltar}</a>
        <CarritoProvider>
          {children}
          <Pedido lang={lang} />
        </CarritoProvider>
        <Revelador />
        <JsonLd datos={organizacion} />
      </body>
    </html>
  );
}
