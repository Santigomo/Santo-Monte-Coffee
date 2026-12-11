"use client";

/** En la ficha: presentación + cantidad → agregar al pedido, o pedir solo este café. */
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang, ProductoDetalle } from "@/lib/catalogo";
import { nombreCompleto, t } from "@/lib/i18n";
import { waLink } from "@/lib/marca";
import { useCarrito } from "./CarritoProvider";

export function SelectorPedido({ producto, lang }: { producto: ProductoDetalle; lang: Lang }) {
  const tx = t(lang);
  const { agregar, abrir } = useCarrito();
  const id = useId();
  const presentaciones = producto.presentaciones.length ? producto.presentaciones : [250];
  const [presentacion, setPresentacion] = useState(presentaciones[0]);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const nombre = nombreCompleto(lang === "en" ? producto.nombre_en || producto.nombre : producto.nombre, producto.proceso, lang);
  const ref = useRef<HTMLDivElement>(null);
  // Barra fija en el celular: aparece cuando el selector sale de la pantalla, para que
  // agregar al pedido esté siempre a un toque (patrón común en tiendas de café).
  const [barra, setBarra] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || producto.agotado) return;
    const movil = window.matchMedia("(max-width: 799px)");
    const io = new IntersectionObserver(([e]) => {
      // Solo cuando el selector quedó ARRIBA (ya se pasó), no antes de llegar a él.
      setBarra(movil.matches && !e.isIntersecting && e.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [producto.agotado]);

  useEffect(() => {
    // Mientras se ve la barra, el botón flotante del pedido se esconde (los dos van abajo).
    document.body.classList.toggle("con-barra-pedido", barra);
    return () => document.body.classList.remove("con-barra-pedido");
  }, [barra]);

  if (producto.agotado) return <p className="pildora">{tx.agotado}</p>;

  const solo = waLink([tx.waHola, `• ${cantidad} × ${nombre} · ${presentacion} g`, "", tx.waCierre].join("\n"));

  function alAgregar() {
    agregar({ id: producto.id, slug: producto.slug, nombre: producto.nombre, nombre_en: producto.nombre_en, proceso: producto.proceso, bolsa: producto.bolsa, presentacion, cantidad });
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1800);
  }

  return (
    <div className="selector" ref={ref}>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="etiqueta" style={{ marginBottom: "0.7rem" }}>{tx.presentacion}</legend>
        <div className="opciones">
          {presentaciones.map((g) => (
            <label key={g} className="opcion">
              <input type="radio" name={`${id}-p`} value={g} checked={presentacion === g} onChange={() => setPresentacion(g)} />
              <span>{g} g</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <p className="etiqueta" id={`${id}-c`} style={{ marginBottom: "0.7rem" }}>{tx.cantidad}</p>
        <div className="contador" role="group" aria-labelledby={`${id}-c`}>
          <button type="button" aria-label={tx.menos} onClick={() => setCantidad((c) => Math.max(1, c - 1))}>−</button>
          <output aria-live="polite">{cantidad}</output>
          <button type="button" aria-label={tx.mas} onClick={() => setCantidad((c) => Math.min(24, c + 1))}>+</button>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem" }}>
        <button type="button" className="boton" onClick={alAgregar}>{agregado ? `✓ ${tx.agregado}` : tx.agregar}</button>
        {agregado ? (
          <button type="button" className="boton boton--velo" onClick={abrir}>{tx.tuPedido} →</button>
        ) : (
          <a className="boton boton--velo" href={solo} target="_blank" rel="noopener">{tx.pedirSolo}</a>
        )}
      </div>
      <p className="suave" style={{ fontSize: "var(--t-pequeno)" }} role="status">{agregado ? `${nombre} · ${cantidad} × ${presentacion} g` : tx.notaPedido}</p>
      {/* Portal a <body>: dentro de la ficha, el contenedor (z-index propio) la dejaría debajo de las secciones siguientes. */}
      {barra && createPortal(
        <div className="barra-pedido" role="region" aria-label={tx.tuPedido}>
          <span className="barra-pedido__nombre">
            {producto.bolsa && <img src={producto.bolsa} alt="" width={30} height={44} />}
            <span><strong>{nombre}</strong><br /><small>{cantidad} × {presentacion} g</small></span>
          </span>
          <button type="button" className="boton" onClick={agregado ? abrir : alAgregar}>{agregado ? `${tx.tuPedido} →` : tx.agregar}</button>
        </div>,
        document.body,
      )}
    </div>
  );
}
