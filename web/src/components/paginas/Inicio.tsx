import Link from "next/link";
import { Aviso } from "@/components/sitio/Aviso";
import { Encabezado } from "@/components/sitio/Encabezado";
import { HeroVideo } from "@/components/sitio/HeroVideo";
import { JsonLd } from "@/components/sitio/JsonLd";
import { Pie } from "@/components/sitio/Pie";
import { TarjetaCafe } from "@/components/sitio/TarjetaCafe";
import { getAviso, getCatalogo, tr, type Aviso as AvisoT, type Categoria, type Lang } from "@/lib/catalogo";
import { lecciones } from "@/lib/contenido";
import { formatoAltura, nombreCompleto, rutaProducto, rutas, t } from "@/lib/i18n";
import { instagramUrl, MARCA, waLink } from "@/lib/marca";

export async function Inicio({ lang }: { lang: Lang }) {
  const tx = t(lang);
  // La portada se publica aunque la API esté caída: sin catálogo, pero sin error.
  const [categorias, aviso] = await Promise.all([
    getCatalogo().catch(() => [] as Categoria[]),
    getAviso().catch(() => null as AvisoT | null),
  ]);
  const vitrinas = categorias.filter((c) => c.modo_vitrina !== "proximamente" && c.productos.length);
  const proximamente = categorias.filter((c) => c.modo_vitrina === "proximamente" && c.productos.length);
  const cafes = vitrinas.flatMap((c) => c.productos).filter((p) => p.es_cafe);
  const alterna = rutas.inicio[lang === "es" ? "en" : "es"];

  return (
    <>
      <Aviso aviso={aviso} lang={lang} />
      <Encabezado lang={lang} alterna={alterna} />
      <main id="contenido">
        {/* Hero con video */}
        <section className="hero" aria-labelledby="hero-titulo">
          <HeroVideo />
          <div className="contenedor hero__contenido">
            <img src="/marca/ojo-crema.svg" alt="" className="hero__ojo" width={150} height={84} />
            <p className="etiqueta">{tx.lote} {MARCA.lote} · {MARCA.finca} · {MARCA.municipio}, {MARCA.departamento}</p>
            <h1 id="hero-titulo" className="display" style={{ marginTop: "1rem" }}>{tx.heroTitulo}</h1>
            <p className="serif hero__bajada">{tx.heroBajada}</p>
            <p className="hero__texto">{tx.heroTexto}</p>
            <div className="hero__acciones">
              <Link className="boton" href="#cafes">{tx.verCafes} <span className="flecha" aria-hidden="true">→</span></Link>
              <a className="boton boton--velo" href={waLink(tx.waGeneral)} target="_blank" rel="noopener">{tx.pedirWhatsapp}</a>
            </div>
          </div>
        </section>

        {/* Franja de datos reales: lo que da confianza sin inventar promesas (sin precios ni fechas). */}
        <div className="franja">
          <ul className="contenedor">
            <li><img src="/marca/ojo-sticker-oscuro.svg" alt="" width={26} height={15} />{MARCA.finca} · {MARCA.municipio}, {MARCA.departamento}</li>
            <li>{formatoAltura(MARCA.altitud, lang)} {tx.msnm}</li>
            <li>{lang === "es" ? "Grano entero · 250 g" : "Whole bean · 250 g"}</li>
            <li>{lang === "es" ? "Etiquetado a mano" : "Hand-labelled"}</li>
            <li>{lang === "es" ? "Pedido directo por WhatsApp" : "Order direct on WhatsApp"}</li>
          </ul>
        </div>

        {/* Manifiesto */}
        <section className="seccion seccion--papel" aria-labelledby="manifiesto">
          <img src="/marca/ojo-oscuro.svg" alt="" className="ojo-fondo" style={{ left: "-12%", top: "8%" }} loading="lazy" fetchPriority="low" />
          <div className="contenedor dos-columnas">
            <div className="revelar">
              <p className="etiqueta" style={{ marginBottom: "1.4rem" }}>{lang === "es" ? "Lo que el monte vio" : "What the mountain saw"}</p>
              <h2 id="manifiesto" className="serif t-3">{tx.frase}</h2>
              <p className="suave" style={{ marginTop: "1.8rem", maxWidth: "46ch" }}>
                {lang === "es"
                  ? "Santo Monte nace en la montaña del Huila. Lotes pequeños, seleccionados a mano, tostados para mostrar el origen y no para esconderlo. Si un café no pasa la prueba del monte, no lleva nuestro ojo."
                  : "Santo Monte was born in the mountains of Huila. Small, hand-sorted lots, roasted to reveal origin rather than hide it. If a coffee doesn't pass the mountain's test, it doesn't carry our eye."}
              </p>
              <Link className="boton" href={rutas.origen[lang]} style={{ marginTop: "2rem" }}>{tx.conoceOrigen} <span className="flecha" aria-hidden="true">→</span></Link>
            </div>
            <figure className="foto revelar" style={{ aspectRatio: "4 / 5", "--retraso": "0.12s" } as React.CSSProperties}>
              <img src="/img/catando-montana-800.webp" srcSet="/img/catando-montana-800.webp 800w, /img/catando-montana-1600.webp 1600w" sizes="(min-width: 900px) 45vw, 92vw" alt={lang === "es" ? "Una persona prueba café al atardecer frente a la montaña." : "Someone tasting coffee at dusk in front of the mountain."} loading="lazy" width={800} height={533} />
            </figure>
          </div>
        </section>

        {/* Catálogo */}
        <section id="cafes" className="seccion seccion--verde" aria-labelledby="cafes-titulo">
          <img src="/marca/ojo-crema.svg" alt="" className="ojo-fondo" style={{ right: "-25%", top: "-6%" }} loading="lazy" fetchPriority="low" />
          <div className="contenedor">
            {vitrinas.length === 0 && (
              <div className="titulo-seccion">
                <h2 id="cafes-titulo" className="display t-4">{tx.navCafes}</h2>
                <p className="suave">{tx.sinConexion}</p>
                <a className="boton" href={waLink(tx.waGeneral)} target="_blank" rel="noopener" style={{ justifySelf: "start" }}>{tx.pedirWhatsapp}</a>
              </div>
            )}
            {vitrinas.map((cat, i) => (
              <div key={cat.id} style={{ marginTop: i ? "5rem" : 0 }}>
                <div className="titulo-seccion revelar">
                  <img src="/marca/ojo-sticker-crema.svg" alt="" className="marca-seccion" width={54} height={30} />
                  <p className="etiqueta">{tx.lote} {MARCA.lote} · {cat.productos.length} {lang === "es" ? "cafés" : "coffees"}</p>
                  <h2 id={i === 0 ? "cafes-titulo" : undefined} className="display t-4">{tr(cat.nombre, cat.nombre_en, lang)}</h2>
                  {cat.descripcion && <p className="serif t-1" style={{ color: "var(--crema)" }}>{tr(cat.descripcion, cat.descripcion_en, lang)}</p>}
                </div>
                <div className="grilla-cafes">
                  {cat.productos.map((p, j) => <TarjetaCafe key={p.id} producto={p} lang={lang} indice={j} />)}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Guía */}
        {cafes.length > 0 && (
          <section className="seccion seccion--leche" aria-labelledby="guia">
            <div className="contenedor dos-columnas" style={{ alignItems: "start" }}>
              <div className="revelar">
                <img src="/marca/ojo-sticker-oscuro.svg" alt="" className="marca-seccion" width={54} height={30} />
                <h2 id="guia" className="display t-4">{tx.guiaTitulo}</h2>
                <p className="suave" style={{ marginTop: "1.2rem", maxWidth: "36ch" }}>{tx.guiaTexto}</p>
              </div>
              <ol className="guia">
                {cafes.map((p, i) => (
                  <li key={p.id} className="revelar" style={{ "--retraso": `${i * 0.05}s` } as React.CSSProperties}>
                    <Link href={rutaProducto(p.slug, lang)}>
                      <span className="display guia__num">{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="serif t-1">{tr(p.perfil, p.perfil_en, lang)}</span>
                        <small>{nombreCompleto(tr(p.nombre, p.nombre_en, lang), p.proceso, lang)}</small>
                      </span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* A mano */}
        <section className="seccion seccion--negro" aria-labelledby="manos">
          <div className="contenedor">
            <div className="titulo-seccion revelar">
              <h2 id="manos" className="display t-3">{tx.manos}</h2>
              <p className="suave">{tx.manosTexto}</p>
            </div>
            <div className="tira-fotos">
              {[
                ["granos-tostados", lang === "es" ? "Granos recién tostados." : "Freshly roasted beans."],
                ["molino", lang === "es" ? "Molino manual junto a granos de café." : "Hand grinder next to coffee beans."],
                ["v60-servido", lang === "es" ? "Café recién servido desde un V60." : "Coffee just served from a V60."],
                ["sticker", lang === "es" ? "Manos pegando la etiqueta de Santo Monte en una bolsa." : "Hands applying the Santo Monte label to a bag."],
              ].map(([img, alt], i) => (
                <figure key={img} className="foto revelar" style={{ "--retraso": `${i * 0.08}s` } as React.CSSProperties}>
                  <img src={`/img/${img}-800.webp`} alt={alt} loading="lazy" width={800} height={1000} />
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Próximamente (kits) */}
        {proximamente.map((cat) => (
          <section key={cat.id} className="seccion seccion--crema" aria-labelledby={`cat-${cat.slug}`}>
            <div className="contenedor dos-columnas" style={{ alignItems: "start" }}>
              <div className="revelar">
                <img src="/marca/ojo-sticker-oscuro.svg" alt="" className="marca-seccion" width={54} height={30} />
                <p className="etiqueta">{tr(cat.nombre, cat.nombre_en, lang)}</p>
                <h2 id={`cat-${cat.slug}`} className="display t-3" style={{ marginTop: "0.8rem" }}>{tx.kitsTitulo}</h2>
                <p className="suave" style={{ marginTop: "1rem", maxWidth: "40ch" }}>{tx.kitsTexto}</p>
              </div>
              <ul style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                {cat.productos.map((k, i) => {
                  const nombre = tr(k.nombre, k.nombre_en, lang);
                  return (
                    <li key={k.id} className="tarjeta revelar" style={{ "--retraso": `${i * 0.08}s` } as React.CSSProperties}>
                      <div className="foto" style={{ aspectRatio: "4 / 3", marginBottom: "1.2rem", display: "grid", placeItems: "center" }}>
                        {k.portada?.url ? <img src={k.portada.url} alt={tr(k.portada.alt, k.portada.alt_en, lang)} loading="lazy" width={600} height={450} /> : <img src="/marca/ojo-crema.svg" alt="" style={{ width: "55%", height: "auto" }} />}
                      </div>
                      <span className="pildora" style={{ alignSelf: "start" }}>{tx.proximamente}</span>
                      <h3 className="display t-2" style={{ marginTop: "0.8rem" }}>{nombre}</h3>
                      {k.perfil && <p className="suave" style={{ marginTop: "0.4rem" }}>{tr(k.perfil, k.perfil_en, lang)}</p>}
                      <a className="boton boton--velo" style={{ marginTop: "1.2rem" }} href={waLink(`${tx.waKit} ${nombre}.`)} target="_blank" rel="noopener">{tx.avisame}</a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ))}

        {/* Aprende */}
        <section className="seccion seccion--papel" aria-labelledby="aprende">
          <div className="contenedor dos-columnas" style={{ alignItems: "start" }}>
            <div className="revelar">
              <img src="/marca/ojo-sticker-oscuro.svg" alt="" className="marca-seccion" width={54} height={30} />
              <h2 id="aprende" className="display t-3">{tx.aprendeTitulo}</h2>
              <p className="suave" style={{ marginTop: "1rem", maxWidth: "38ch" }}>{tx.aprendeTexto}</p>
              <Link className="boton" href={rutas.aprende[lang]} style={{ marginTop: "2rem" }}>{tx.empezarSerie} <span className="flecha" aria-hidden="true">→</span></Link>
            </div>
            <ol className="guia">
              {lecciones.map((l, i) => (
                <li key={l.numero} className="revelar" style={{ "--retraso": `${i * 0.05}s` } as React.CSSProperties}>
                  <Link href={`${rutas.aprende[lang]}#leccion-${l.numero}`}>
                    <span className="display guia__num">0{l.numero}</span>
                    <span><span className="serif t-1">{l.titulo[lang]}</span><small>{l.bajada[lang]}</small></span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Cómo pedir */}
        <section className="seccion seccion--verde" aria-labelledby="pedir">
          <img src="/marca/ojo-crema.svg" alt="" className="ojo-fondo" style={{ left: "-20%", bottom: "-30%" }} loading="lazy" fetchPriority="low" />
          <div className="contenedor dos-columnas">
            <div className="revelar">
              <p className="etiqueta">{tx.comoPedir}</p>
              <h2 id="pedir" className="display t-4" style={{ marginTop: "1rem" }}>{tx.precio}</h2>
              <ol style={{ marginTop: "2rem", display: "grid", gap: "0.6rem", maxWidth: "34rem" }}>
                {tx.pasos.map((p, i) => (
                  <li key={p} style={{ display: "flex", gap: "1rem", background: "var(--velo)", borderRadius: "8px", padding: "0.9rem 1.1rem" }}>
                    <span className="display" style={{ color: "var(--crema)", fontSize: "1.3rem" }}>0{i + 1}</span><span>{p}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="revelar" style={{ display: "grid", gap: "0.8rem", justifyItems: "start" }}>
              <a className="boton" style={{ minHeight: 60, fontSize: "var(--t-0)" }} href={waLink(tx.waGeneral)} target="_blank" rel="noopener">{tx.pedirWhatsapp} <span className="flecha" aria-hidden="true">→</span></a>
              <a className="boton boton--velo" href={instagramUrl} target="_blank" rel="noopener">{tx.oPorDm} · @{MARCA.instagram}</a>
              <p className="mano t-1" style={{ marginTop: "0.6rem" }}>{lang === "es" ? "te escribo de vuelta" : "I'll write back"}</p>
            </div>
          </div>
        </section>
      </main>
      <Pie lang={lang} alterna={alterna} />
      <JsonLd datos={{ "@context": "https://schema.org", "@type": "WebSite", name: MARCA.nombre, url: `${MARCA.sitioUrl}${rutas.inicio[lang]}`, inLanguage: lang === "es" ? "es-CO" : "en", publisher: { "@id": `${MARCA.sitioUrl}/#organizacion` } }} />
    </>
  );
}
