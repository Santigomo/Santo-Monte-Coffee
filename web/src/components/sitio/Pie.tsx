import Link from "next/link";
import type { Lang } from "@/lib/catalogo";
import { formatoAltura, rutas, t } from "@/lib/i18n";
import { instagramUrl, MARCA, waLink } from "@/lib/marca";

export function Pie({ lang, alterna }: { lang: Lang; alterna: string }) {
  const tx = t(lang);
  const tel = `+${MARCA.whatsapp.slice(0, 2)} ${MARCA.whatsapp.slice(2, 5)} ${MARCA.whatsapp.slice(5, 8)} ${MARCA.whatsapp.slice(8)}`;
  return (
    <footer className="pie">
      <img src="/marca/ojo-crema.svg" alt="" className="ojo-fondo" style={{ right: "-18%", bottom: "-20%", width: "min(80vw, 900px)" }} loading="lazy" fetchPriority="low" />
      <div className="contenedor" style={{ position: "relative", zIndex: 1 }}>
        <div className="pie__fila">
          <div>
            <img src="/marca/logo-vertical-crema.svg" alt={MARCA.nombre} width={200} height={142} loading="lazy" />
            <p className="serif t-1" style={{ marginTop: "1.6rem", maxWidth: "22ch" }}>{tx.frase}</p>
          </div>
          <div>
            <h2 className="etiqueta">{lang === "es" ? "Pedidos" : "Orders"}</h2>
            <ul>
              <li><a href={waLink(tx.waGeneral)} target="_blank" rel="noopener">WhatsApp {tel}</a></li>
              <li><a href={instagramUrl} target="_blank" rel="noopener">Instagram @{MARCA.instagram}</a></li>
            </ul>
          </div>
          <div>
            <h2 className="etiqueta">{lang === "es" ? "Sitio" : "Site"}</h2>
            <ul>
              <li><Link href={rutas.cafes[lang]}>{tx.navCafes}</Link></li>
              <li><Link href={rutas.origen[lang]}>{tx.navOrigen}</Link></li>
              <li><Link href={rutas.aprende[lang]}>{tx.navAprende}</Link></li>
              <li><a href={alterna} hrefLang={lang === "es" ? "en" : "es"}>{tx.otroIdioma}</a></li>
            </ul>
          </div>
        </div>
        <div className="pie__legal">
          <span>{MARCA.finca} · {MARCA.municipio}, {MARCA.departamento} · {formatoAltura(MARCA.altitud, lang)} {tx.msnm}</span>
          <span>{MARCA.nombre} · {tx.pie}</span>
        </div>
      </div>
    </footer>
  );
}
