import Link from "next/link";
import { Encabezado } from "@/components/sitio/Encabezado";
import { JsonLd } from "@/components/sitio/JsonLd";
import { Pie } from "@/components/sitio/Pie";
import type { Lang } from "@/lib/catalogo";
import { brujula, lecciones, portadaLeccion, recetas } from "@/lib/contenido";
import { rutas, t } from "@/lib/i18n";
import { MARCA } from "@/lib/marca";

export function Aprende({ lang }: { lang: Lang }) {
  const tx = t(lang);
  const es = lang === "es";
  const alterna = rutas.aprende[es ? "en" : "es"];
  return (
    <>
      <Encabezado lang={lang} alterna={alterna} />
      <main id="contenido">
        <section className="seccion seccion--negro">
          <img src="/marca/ojo-crema.svg" alt="" className="ojo-fondo" style={{ right: "-22%", top: "0" }} loading="lazy" fetchPriority="low" />
          <div className="contenedor">
            <p className="etiqueta">{es ? "Serie · 6 lecciones" : "Series · 6 lessons"}</p>
            <h1 className="display t-4" style={{ marginTop: "1rem", maxWidth: "14ch" }}>{tx.aprendeTitulo}</h1>
            <p className="serif t-2" style={{ marginTop: "1.4rem", color: "var(--crema)", maxWidth: "26ch" }}>
              {es ? "Para quien diga que «todo el café sabe igual»." : "For whoever says “all coffee tastes the same”."}
            </p>
            <nav aria-label={es ? "Lecciones" : "Lessons"} style={{ marginTop: "2.5rem" }}>
              <ul className="indice-lecciones">
                {lecciones.map((l) => <li key={l.numero}><a className="boton boton--velo" href={`#leccion-${l.numero}`}>0{l.numero} · {l.titulo[lang]}</a></li>)}
                <li><a className="boton" href="#recetas">{es ? "Recetas" : "Recipes"}</a></li>
              </ul>
            </nav>
          </div>
        </section>

        {lecciones.map((l, i) => (
          <section key={l.numero} id={`leccion-${l.numero}`} className={`seccion ${i % 2 ? "seccion--negro" : "seccion--papel"}`} aria-labelledby={`l${l.numero}`}>
            <div className={`contenedor leccion${i % 2 ? " leccion--invertida" : ""}`}>
              <figure className="foto revelar">
                <img src={portadaLeccion(l.numero, lang)} alt={l.alt[lang]} loading="lazy" width={720} height={960} />
              </figure>
              <div className="revelar">
                <p className="etiqueta">{es ? "Lección" : "Lesson"} 0{l.numero} / 06</p>
                <h2 id={`l${l.numero}`} className="display t-3" style={{ marginTop: "0.8rem" }}>{l.titulo[lang]}</h2>
                <p className="serif t-2" style={{ marginTop: "1rem" }}>{l.bajada[lang]}</p>
                <div style={{ marginTop: "1.6rem", display: "grid", gap: "1rem", maxWidth: "60ch" }}>{l.cuerpo[lang].map((p) => <p key={p} className="suave">{p}</p>)}</div>
              </div>
            </div>
          </section>
        ))}

        <section id="recetas" className="seccion seccion--verde" aria-labelledby="recetas-titulo">
          <div className="contenedor">
            <p className="etiqueta">{es ? "Bitácoras" : "Logbooks"}</p>
            <h2 id="recetas-titulo" className="display t-4" style={{ marginTop: "1rem" }}>{es ? "Recetas del monte" : "Mountain recipes"}</h2>
            <div style={{ display: "grid", gap: "1.2rem", marginTop: "3rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))" }}>
              {recetas.map((r) => (
                <article key={r.id} className="receta revelar" aria-labelledby={`r-${r.id}`}>
                  <p className="etiqueta">{r.cafe[lang]}</p>
                  <h3 id={`r-${r.id}`} className="display t-3" style={{ marginTop: "0.6rem" }}>{r.titulo[lang]}</h3>
                  <p className="suave" style={{ marginTop: "1rem", fontSize: "var(--t-pequeno)" }}>{r.bajada[lang]}</p>
                  <dl className="datos" style={{ marginTop: "1.6rem", gridTemplateColumns: "repeat(3, 1fr)" }}>
                    {r.datos.map((d) => <div key={d.etiqueta.es}><dt>{d.etiqueta[lang]}</dt><dd className="display" style={{ fontSize: "1.6rem" }}>{d.valor}</dd></div>)}
                  </dl>
                  <ol className="pasos">{r.pasos.map((p) => <li key={p.tiempo}><span className="display">{p.tiempo}</span><span>{p.texto[lang]}</span></li>)}</ol>
                  <p className="mano t-1" style={{ marginTop: "1.4rem" }}>{r.cierre[lang]}</p>
                </article>
              ))}
            </div>
            <h3 className="serif t-2" style={{ marginTop: "4rem" }}>{es ? "Brújula de extracción" : "Extraction compass"}</h3>
            <dl className="datos" style={{ marginTop: "1.2rem" }}>
              {brujula.map((b) => <div key={b.sintoma.es}><dt>{b.sintoma[lang]}</dt><dd>→ {b.ajuste[lang]}</dd></div>)}
            </dl>
            <Link className="boton" href={rutas.cafes[lang]} style={{ marginTop: "3rem" }}>{tx.verCafes} <span className="flecha" aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>
      <Pie lang={lang} alterna={alterna} />
      <JsonLd datos={{ "@context": "https://schema.org", "@type": "Article", headline: tx.aprendeTitulo, inLanguage: es ? "es-CO" : "en", author: { "@id": `${MARCA.sitioUrl}/#organizacion` }, publisher: { "@id": `${MARCA.sitioUrl}/#organizacion` } }} />
    </>
  );
}
