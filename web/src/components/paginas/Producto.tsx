import Link from "next/link";
import { SelectorPedido } from "@/components/carrito/SelectorPedido";
import { Encabezado } from "@/components/sitio/Encabezado";
import { JsonLd } from "@/components/sitio/JsonLd";
import { Pie } from "@/components/sitio/Pie";
import { RecetaTarjeta } from "@/components/sitio/RecetaTarjeta";
import { TarjetaCafe } from "@/components/sitio/TarjetaCafe";
import { tr, type Lang, type Producto as ProductoT, type ProductoDetalle } from "@/lib/catalogo";
import { recetasDe } from "@/lib/contenido";
import { formatoAltura, nombreCompleto, procesoTexto, rutaProducto, rutas, t } from "@/lib/i18n";
import { MARCA, waLink } from "@/lib/marca";

/** `otros`: el resto del catálogo, para sugerir otros cafés del lote al final de la ficha. */
export function Producto({ producto: p, lang, otros = [] }: { producto: ProductoDetalle; lang: Lang; otros?: ProductoT[] }) {
  const tx = t(lang);
  const nombre = tr(p.nombre, p.nombre_en, lang);
  const completo = nombreCompleto(nombre, p.proceso, lang);
  const notas = lang === "en" && p.notas_en.length ? p.notas_en : p.notas;
  const parrafos = tr(p.descripcion, p.descripcion_en, lang).split(/\n\s*\n/).filter(Boolean);
  const alterna = rutaProducto(p.slug, lang === "es" ? "en" : "es");
  const fotos = p.medios.filter((m) => m.url);
  const recetas = recetasDe(p.slug);
  const nombreDe = (slug: string) => {
    const c = slug === p.slug ? p : otros.find((o) => o.slug === slug);
    return c ? nombreCompleto(tr(c.nombre, c.nombre_en, lang), c.proceso, lang) : "";
  };
  // Venta cruzada: primero los cafés de la misma categoría, sin "próximamente" ni el actual.
  const sugeridos = otros.filter((o) => o.slug !== p.slug && !o.proximamente && o.es_cafe === p.es_cafe).slice(0, 4);

  const productoLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${MARCA.nombre} ${completo}`,
    description: parrafos.join(" "),
    brand: { "@type": "Brand", name: MARCA.nombre },
    image: [p.bolsa, ...fotos.map((f) => f.url)].filter(Boolean).map((u) => `${MARCA.sitioUrl}${u}`),
    url: `${MARCA.sitioUrl}${rutaProducto(p.slug, lang)}`,
    sku: p.slug,
    countryOfOrigin: { "@type": "Country", name: "Colombia" },
    // Sin `offers` a propósito: no se publican precios (decisión del dueño).
    additionalProperty: [
      p.proceso && { "@type": "PropertyValue", name: tx.proceso, value: procesoTexto(p.proceso, lang) },
      p.productor && { "@type": "PropertyValue", name: tx.productor, value: p.productor },
      p.region && { "@type": "PropertyValue", name: tx.origen, value: p.region },
      p.altitud_msnm && { "@type": "PropertyValue", name: tx.altura, value: p.altitud_msnm, unitCode: "MTR" },
      notas.length && { "@type": "PropertyValue", name: tx.notas, value: notas.join(", ") },
    ].filter(Boolean),
  };
  const migas = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: MARCA.nombre, item: `${MARCA.sitioUrl}${rutas.inicio[lang]}` },
      { "@type": "ListItem", position: 2, name: completo, item: `${MARCA.sitioUrl}${rutaProducto(p.slug, lang)}` },
    ],
  };

  return (
    <>
      <Encabezado lang={lang} alterna={alterna} />
      <main id="contenido">
        <section className="seccion seccion--papel" style={{ paddingTop: "clamp(2rem, 5vw, 4rem)" }}>
          <div className="contenedor">
            <Link className="enlace" href={rutas.cafes[lang]} style={{ fontSize: "var(--t-pequeno)" }}>← {tx.volver}</Link>
            <div className="ficha" style={{ marginTop: "1.6rem" }}>
              <div className="ficha__bolsa">
                <img src="/marca/ojo-oscuro.svg" alt="" className="ojo-fondo" style={{ top: "6%" }} loading="lazy" fetchPriority="low" />
                {p.bolsa && <img className="bolsa" src={p.bolsa} alt={`${completo}, ${p.presentaciones[0] ?? 250} g`} width={460} height={700} fetchPriority="high" />}
                <p className="mano t-1" style={{ position: "absolute", bottom: "1.2rem", right: "1.4rem", color: "var(--verde)", zIndex: 1 }}>{tx.aprobado}</p>
              </div>

              <div style={{ display: "grid", gap: "2rem" }}>
                <div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.2rem" }}>
                    {p.limitado && <span className="pildora pildora--acento">{tx.limitado}</span>}
                    {p.agotado && <span className="pildora">{tx.agotado}</span>}
                    {!p.agotado && p.por_acabarse && <span className="pildora">{tx.porAcabarse}</span>}
                  </div>
                  <h1>
                    <span className="serif">{nombre}</span>
                    {p.proceso && <span className="display">{procesoTexto(p.proceso, lang)}</span>}
                  </h1>
                  {tr(p.titular, p.titular_en, lang) && <p className="serif t-2" style={{ marginTop: "1.4rem" }}>{tr(p.titular, p.titular_en, lang)}</p>}
                </div>

                {notas.length > 0 && (
                  <div>
                    <h2 className="etiqueta" style={{ marginBottom: "0.8rem" }}>{tx.notas}</h2>
                    <ul className="notas-chips">{notas.map((n) => <li key={n}>{n}</li>)}</ul>
                  </div>
                )}

                {parrafos.length > 0 && <div style={{ display: "grid", gap: "1rem", maxWidth: "60ch" }}>{parrafos.map((x) => <p key={x}>{x}</p>)}</div>}

                {tr(p.para_ti_si, p.para_ti_si_en, lang) && (
                  <p className="serif t-1">{tx.paraTi} {tr(p.para_ti_si, p.para_ti_si_en, lang).toLowerCase()}.</p>
                )}

                {p.es_cafe && (
                  <dl className="datos">
                    {p.productor && <div><dt>{tx.productor}</dt><dd>{p.productor}</dd></div>}
                    {p.region && <div><dt>{tx.origen}</dt><dd>{p.region}</dd></div>}
                    {p.altitud_msnm && <div><dt>{tx.altura}</dt><dd>{formatoAltura(p.altitud_msnm, lang)} {tx.msnm}</dd></div>}
                    {p.proceso && <div><dt>{tx.proceso}</dt><dd>{procesoTexto(p.proceso, lang)}</dd></div>}
                  </dl>
                )}

                {p.proximamente ? (
                  <a className="boton" href={waLink(`${tx.waKit} ${nombre}.`)} target="_blank" rel="noopener">{tx.avisame}</a>
                ) : (
                  <>
                    <p className="precio-pregunta"><span>{p.presentaciones.map((g) => `${g} g`).join(" · ")}</span><span className="display">{tx.precio}</span></p>
                    <SelectorPedido producto={p} lang={lang} />
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {fotos.length > 0 && (
          <section className="seccion seccion--negro" aria-label={lang === "es" ? "Fotos" : "Photos"} style={{ paddingBlock: "clamp(3rem, 7vw, 6rem)" }}>
            <div className="contenedor">
              <div className="galeria" tabIndex={0} aria-label={lang === "es" ? "Galería, desliza para ver más" : "Gallery, swipe for more"}>
                {fotos.map((m) => (
                  <figure key={m.id} className="foto">
                    {m.tipo === "video" ? (
                      <video src={m.url!} poster={m.poster ?? undefined} muted playsInline controls preload="none" />
                    ) : (
                      <img src={m.url!} alt={tr(m.alt, m.alt_en, lang) || completo} loading="lazy" width={600} height={750} />
                    )}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {recetas.length > 0 && (
          <section className="seccion seccion--leche" aria-labelledby="como-prepararlo">
            <div className="contenedor">
              <div className="titulo-seccion revelar">
                <img src="/marca/ojo-sticker-oscuro.svg" alt="" className="marca-seccion" width={54} height={30} />
                <h2 id="como-prepararlo" className="display t-3">{lang === "es" ? "Así lo preparamos" : "How we brew it"}</h2>
                <p className="suave">{lang === "es" ? "La receta de nuestra bitácora con este café." : "The recipe from our logbook with this coffee."}</p>
              </div>
              <div style={{ display: "grid", gap: "1.2rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))" }}>
                {recetas.map((r) => (
                  <RecetaTarjeta key={r.id} receta={r} lang={lang} compacta
                    enlaces={r.cafes.filter((s) => s !== p.slug).map((slug) => ({ slug, nombre: nombreDe(slug) })).filter((c) => c.nombre)} />
                ))}
              </div>
              <Link className="enlace" href={`${rutas.aprende[lang]}#recetas`} style={{ display: "inline-block", marginTop: "1.6rem", fontSize: "var(--t-pequeno)" }}>
                {lang === "es" ? "Más recetas y lecciones →" : "More recipes and lessons →"}
              </Link>
            </div>
          </section>
        )}

        {sugeridos.length > 0 && (
          <section className="seccion seccion--verde" aria-labelledby="otros-cafes">
            <img src="/marca/ojo-crema.svg" alt="" className="ojo-fondo" style={{ right: "-25%", top: "-10%" }} loading="lazy" fetchPriority="low" />
            <div className="contenedor">
              <div className="titulo-seccion revelar">
                <img src="/marca/ojo-sticker-crema.svg" alt="" className="marca-seccion" width={54} height={30} />
                <h2 id="otros-cafes" className="display t-3">{lang === "es" ? "Del mismo monte" : "From the same mountain"}</h2>
                <p className="suave">{lang === "es" ? "Otros cafés del lote para armar tu pedido." : "Other coffees from the lot to build your order."}</p>
              </div>
              <div className="grilla-cafes">
                {sugeridos.map((o, i) => <TarjetaCafe key={o.id} producto={o} lang={lang} indice={i} />)}
              </div>
            </div>
          </section>
        )}
      </main>
      <Pie lang={lang} alterna={alterna} />
      <JsonLd datos={[productoLd, migas]} />
    </>
  );
}
