import Link from "next/link";
import type { Lang } from "@/lib/catalogo";
import type { Receta } from "@/lib/contenido";
import { rutaProducto } from "@/lib/i18n";

/**
 * Receta de bitácora. Se usa en Aprende y en la ficha de cada café: poner la guía
 * de preparación junto al café que se compra es de lo que más ayuda a decidir.
 * `enlaces`: cafés de la receta con su nombre ya traducido (vacío = no se enlazan).
 */
export function RecetaTarjeta({ receta: r, lang, enlaces = [], compacta = false }: {
  receta: Receta;
  lang: Lang;
  enlaces?: { slug: string; nombre: string }[];
  compacta?: boolean;
}) {
  const es = lang === "es";
  return (
    <article className="receta revelar" aria-labelledby={`r-${r.id}`}>
      <p className="etiqueta">{r.cafe[lang]}</p>
      <h3 id={`r-${r.id}`} className="display t-3" style={{ marginTop: "0.6rem" }}>{r.titulo[lang]}</h3>
      <p className="suave" style={{ marginTop: "1rem", fontSize: "var(--t-pequeno)" }}>{r.bajada[lang]}</p>
      <dl className="datos" style={{ marginTop: "1.6rem", gridTemplateColumns: "repeat(3, 1fr)" }}>
        {r.datos.map((d) => <div key={d.etiqueta.es}><dt>{d.etiqueta[lang]}</dt><dd className="display" style={{ fontSize: "1.6rem" }}>{d.valor}</dd></div>)}
      </dl>
      {!compacta && <ol className="pasos">{r.pasos.map((p) => <li key={p.tiempo}><span className="display">{p.tiempo}</span><span>{p.texto[lang]}</span></li>)}</ol>}
      {compacta ? (
        <details className="receta__pasos">
          <summary>{es ? "Ver el paso a paso" : "See step by step"}</summary>
          <ol className="pasos">{r.pasos.map((p) => <li key={p.tiempo}><span className="display">{p.tiempo}</span><span>{p.texto[lang]}</span></li>)}</ol>
        </details>
      ) : (
        <p className="mano t-1" style={{ marginTop: "1.4rem" }}>{r.cierre[lang]}</p>
      )}
      {enlaces.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "1.6rem" }}>
          {enlaces.map((c) => (
            <Link key={c.slug} className="boton boton--velo" href={rutaProducto(c.slug, lang)}>
              {es ? "Pedir" : "Order"} {c.nombre} <span className="flecha" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}
