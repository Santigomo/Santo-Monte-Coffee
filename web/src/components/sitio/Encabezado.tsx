"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCarrito } from "@/components/carrito/CarritoProvider";
import type { Lang } from "@/lib/catalogo";
import { rutas, t } from "@/lib/i18n";
import { MARCA, waLink } from "@/lib/marca";

function Logo() {
  return (
    <span className="logo">
      <img src="/marca/ojo-sticker-crema.svg" alt="" width={52} height={29} />
      <img src="/marca/wordmark-crema.svg" alt={MARCA.nombre} width={124} height={24} />
    </span>
  );
}

/** `alterna`: la misma página en el otro idioma (la calcula cada página). */
export function Encabezado({ lang, alterna }: { lang: Lang; alterna: string }) {
  const tx = t(lang);
  const ruta = usePathname();
  const [menu, setMenu] = useState(false);
  const { totalBolsas, abrir } = useCarrito();
  // El pedido siempre a la vista en el encabezado, no solo en el botón flotante.
  const botonPedido = totalBolsas > 0 && (
    <button type="button" className="boton-encabezado-pedido" onClick={abrir} aria-label={`${tx.tuPedido}: ${totalBolsas} ${tx.bolsas}`}>
      <img src="/marca/ojo-sticker-crema.svg" alt="" width={26} height={15} /><b className="texto" style={{ fontWeight: 400 }}>{tx.tuPedido}</b> <span>{totalBolsas}</span>
    </button>
  );
  const links = [
    { href: rutas.cafes[lang], label: tx.navCafes },
    { href: rutas.origen[lang], label: tx.navOrigen },
    { href: rutas.aprende[lang], label: tx.navAprende },
  ];

  useEffect(() => {
    if (!menu) return;
    document.documentElement.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", tecla);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", tecla);
    };
  }, [menu]);

  return (
    <header className="encabezado">
      <div className="contenedor encabezado__fila">
        <Link href={rutas.inicio[lang]} aria-label={`${MARCA.nombre} · ${tx.descriptor}`}><Logo /></Link>
        <nav aria-label={lang === "es" ? "Principal" : "Main"} className="solo-escritorio">
          <ul>
            {links.map((l) => (
              <li key={l.href}><Link href={l.href} aria-current={ruta === l.href ? "page" : undefined}>{l.label}</Link></li>
            ))}
            <li><a href={alterna} hrefLang={lang === "es" ? "en" : "es"} lang={lang === "es" ? "en" : "es"}>{lang === "es" ? "EN" : "ES"}</a></li>
            <li>{botonPedido || <a className="boton" style={{ minHeight: 42, padding: "0.6em 1.1em" }} href={waLink(tx.waGeneral)} target="_blank" rel="noopener">{tx.pedirWhatsapp}</a>}</li>
          </ul>
        </nav>
        <div className="solo-movil" style={{ gap: "0.5rem", alignItems: "center" }}>
          {botonPedido}
        <button type="button" className="boton boton--velo solo-movil" style={{ minHeight: 44 }} aria-expanded={menu} aria-controls="menu-movil" onClick={() => setMenu(true)}>{tx.menu}</button>
        </div>
      </div>

      {menu && (
        <div id="menu-movil" className="menu-movil" role="dialog" aria-modal="true" aria-label={tx.menu}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Logo />
            <button type="button" className="boton boton--velo" autoFocus onClick={() => setMenu(false)}>{tx.cerrar}</button>
          </div>
          <ul>
            {[{ href: rutas.inicio[lang], label: lang === "es" ? "Inicio" : "Home" }, ...links].map((l) => (
              <li key={l.href}><Link className="display" href={l.href} onClick={() => setMenu(false)}>{l.label}</Link></li>
            ))}
          </ul>
          <div style={{ marginTop: "auto", display: "grid", gap: "1rem" }}>
            <a className="boton" href={waLink(tx.waGeneral)} target="_blank" rel="noopener">{tx.pedirWhatsapp}</a>
            <a className="enlace" href={alterna} hrefLang={lang === "es" ? "en" : "es"}>{tx.otroIdioma}</a>
          </div>
          <img src="/marca/ojo-crema.svg" alt="" className="ojo-fondo" style={{ right: "-30%", bottom: "8%", width: "120%" }} loading="lazy" fetchPriority="low" />
        </div>
      )}
    </header>
  );
}
