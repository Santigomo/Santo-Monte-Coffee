"use client";

/** Botón flotante del pedido y panel lateral con las líneas y el envío a WhatsApp. */
import { useEffect, useRef, useState } from "react";
import { getStock, type Lang } from "@/lib/catalogo";
import { nombreCompleto, t } from "@/lib/i18n";
import { waLink } from "@/lib/marca";
import { useCarrito } from "./CarritoProvider";

export function Pedido({ lang }: { lang: Lang }) {
  const { lineas, totalBolsas, abierto, abrir, cerrar, cambiar, quitar, quitarIds, vaciar } = useCarrito();
  const tx = t(lang);
  const [verificando, setVerificando] = useState(false);
  const [agotados, setAgotados] = useState<string[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  // Bloquea el scroll del cuerpo, enfoca el panel y cierra con Escape.
  useEffect(() => {
    if (!abierto) return;
    const previo = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    panelRef.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", tecla);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", tecla);
      previo?.focus();
    };
  }, [abierto, cerrar]);

  async function enviar() {
    setVerificando(true);
    setAgotados([]);
    try {
      // Justo antes de abrir WhatsApp: ¿se agotó algo mientras el catálogo estaba abierto?
      const stock = await getStock();
      const sinStock = lineas.filter((l) => stock[String(l.id)] === false);
      if (sinStock.length) {
        setAgotados(sinStock.map((l) => nombreCompleto(lang === "en" ? l.nombre_en || l.nombre : l.nombre, l.proceso, lang)));
        quitarIds(sinStock.map((l) => l.id));
        setVerificando(false);
        return; // se muestra el aviso y la persona decide si envía lo que queda
      }
    } catch {
      /* si la API no responde, se envía igual: el negocio confirma por chat */
    }
    const texto = [
      tx.waHola,
      ...lineas.map((l) => `• ${l.cantidad} × ${nombreCompleto(lang === "en" ? l.nombre_en || l.nombre : l.nombre, l.proceso, lang)} · ${l.presentacion} g`),
      "",
      tx.waCierre,
    ].join("\n");
    window.open(waLink(texto), "_blank", "noopener");
    setVerificando(false);
  }

  return (
    <>
      {totalBolsas > 0 && !abierto && (
        <button type="button" className="boton-pedido" onClick={abrir} aria-haspopup="dialog">
          <img src="/marca/ojo-sticker-oscuro.svg" alt="" width={34} height={19} />
          {tx.tuPedido}
          <span className="boton-pedido__n" aria-label={`${totalBolsas} ${tx.bolsas}`}>{totalBolsas}</span>
        </button>
      )}

      {abierto && (
        <>
          <div className="panel-fondo" onClick={cerrar} aria-hidden="true" />
          <div className="panel" role="dialog" aria-modal="true" aria-labelledby="panel-titulo" ref={panelRef} tabIndex={-1}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 id="panel-titulo" className="display t-2">{tx.tuPedido}</h2>
              <button type="button" className="boton boton--velo" onClick={cerrar}>{tx.cerrar}</button>
            </div>

            {agotados.length > 0 && (
              <p className="alerta" role="status" style={{ marginTop: "1rem" }}>
                {tx.seAgotaron} {agotados.join(", ")}.
              </p>
            )}

            {lineas.length === 0 ? (
              <p className="suave" style={{ marginTop: "1.5rem" }}>{tx.pedidoVacio}</p>
            ) : (
              <ul>
                {lineas.map((l) => {
                  const nombre = nombreCompleto(lang === "en" ? l.nombre_en || l.nombre : l.nombre, l.proceso, lang);
                  return (
                    <li key={`${l.id}-${l.presentacion}`} className="linea">
                      {l.bolsa ? <img src={l.bolsa} alt="" width={56} height={70} /> : <span />}
                      <div>
                        <p className="serif t-1" style={{ fontSize: "1.15rem" }}>{nombre}</p>
                        <p className="suave" style={{ fontSize: "var(--t-pequeno)" }}>{l.presentacion} g</p>
                        <button type="button" className="quitar" onClick={() => quitar(l.id, l.presentacion)}>{tx.quitar}</button>
                      </div>
                      <div className="contador">
                        <button type="button" aria-label={`${tx.menos}: ${nombre}`} onClick={() => cambiar(l.id, l.presentacion, l.cantidad - 1)}>−</button>
                        <output aria-live="polite">{l.cantidad}</output>
                        <button type="button" aria-label={`${tx.mas}: ${nombre}`} onClick={() => cambiar(l.id, l.presentacion, l.cantidad + 1)}>+</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div style={{ marginTop: "auto", display: "grid", gap: "0.8rem" }}>
              <button type="button" className="boton" onClick={enviar} disabled={!lineas.length || verificando}>
                {verificando ? tx.verificando : tx.enviarPedido}
              </button>
              <p className="suave" style={{ fontSize: "var(--t-pequeno)" }}>{tx.notaPedido}</p>
              {lineas.length > 0 && (
                <button type="button" className="quitar" style={{ background: "none", border: 0, textDecoration: "underline", cursor: "pointer", justifySelf: "start", padding: 0, fontSize: "var(--t-pequeno)" }} onClick={vaciar}>
                  {lang === "es" ? "Vaciar pedido" : "Clear order"}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
