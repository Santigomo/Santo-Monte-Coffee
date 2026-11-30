import Link from "next/link";
import { Encabezado } from "@/components/sitio/Encabezado";
import { JsonLd } from "@/components/sitio/JsonLd";
import { Pie } from "@/components/sitio/Pie";
import type { Lang } from "@/lib/catalogo";
import { formatoAltura, rutas, t } from "@/lib/i18n";
import { MARCA } from "@/lib/marca";

export function Origen({ lang }: { lang: Lang }) {
  const tx = t(lang);
  const es = lang === "es";
  const alterna = rutas.origen[es ? "en" : "es"];
  const altura = formatoAltura(MARCA.altitud, lang);
  const etapas = es
    ? [
        ["Selección", "Solo la cereza roja. Se recoge a mano, se pasa por agua para retirar la que flota y se clasifica el grano por densidad."],
        ["Proceso", "Lavado para una taza limpia y brillante; natural, secado dentro de su cereza, para más cuerpo, dulzor y fruta madura."],
        ["Tostión", "Tostamos para mostrar el origen, no para esconderlo. Más oscuro no es más fuerte: es más tostado."],
        ["A mano", "Cada bolsa se sella y se etiqueta a mano, con productor, variedad, proceso y altura escritos en la etiqueta."],
      ]
    : [
        ["Selection", "Only red cherries. Picked by hand, floated to remove the ones that rise, and sorted by density."],
        ["Process", "Washed for a clean, bright cup; natural, dried inside its cherry, for more body, sweetness and ripe fruit."],
        ["Roast", "We roast to reveal origin, not to hide it. Darker isn't stronger: it's just more roasted."],
        ["By hand", "Every bag is sealed and labelled by hand, with producer, variety, process and altitude on the label."],
      ];
  return (
    <>
      <Encabezado lang={lang} alterna={alterna} />
      <main id="contenido">
        <section className="hero" aria-labelledby="origen-titulo" style={{ minHeight: "80svh" }}>
          <picture className="hero__fondo">
            <img src="/img/atardecer-1600.webp" srcSet="/img/atardecer-800.webp 800w, /img/atardecer-1600.webp 1600w" sizes="100vw" alt="" fetchPriority="high" width={1600} height={2133} />
          </picture>
          <div className="contenedor hero__contenido">
            <p className="etiqueta">{MARCA.municipio}, {MARCA.departamento} · {MARCA.pais}</p>
            <h1 id="origen-titulo" className="display" style={{ marginTop: "1rem" }}>{MARCA.finca}</h1>
            <p className="serif hero__bajada">{es ? `A ${altura} metros, donde la montaña decide.` : `At ${altura} metres, where the mountain decides.`}</p>
          </div>
        </section>

        <section className="seccion seccion--papel">
          <img src="/marca/ojo-oscuro.svg" alt="" className="ojo-fondo" style={{ right: "-20%", top: "10%" }} loading="lazy" fetchPriority="low" />
          <div className="contenedor dos-columnas">
            <div className="revelar">
              <h2 className="serif t-3">{tx.origenTitulo}</h2>
              <p className="suave" style={{ marginTop: "1.6rem", maxWidth: "50ch" }}>
                {es
                  ? `El Lote ${Number(MARCA.lote)} reúne cinco cafés de ${MARCA.finca}, del productor ${MARCA.productor}, en ${MARCA.municipio}, al sur del Huila. Cinco variedades y dos procesos que muestran lo que la misma montaña puede dar.`
                  : `Lot ${Number(MARCA.lote)} brings together five coffees from ${MARCA.finca}, by producer ${MARCA.productor}, in ${MARCA.municipio}, southern Huila. Five varieties and two processes showing what the same mountain can give.`}
              </p>
            </div>
            <dl className="datos revelar">
              <div><dt>{tx.productor}</dt><dd>{MARCA.productor}</dd></div>
              <div><dt>{tx.origen}</dt><dd>{MARCA.municipio}, {MARCA.departamento}</dd></div>
              <div><dt>{tx.altura}</dt><dd>{altura} {tx.msnm}</dd></div>
              <div><dt>{tx.lote}</dt><dd>{MARCA.lote}</dd></div>
            </dl>
          </div>
        </section>

        <section className="seccion seccion--verde">
          <div className="contenedor">
            <h2 className="display t-3 revelar" style={{ marginBottom: "3rem" }}>{es ? "De la cereza a la bolsa" : "From cherry to bag"}</h2>
            <ol style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
              {etapas.map(([titulo, texto], i) => (
                <li key={titulo} className="tarjeta revelar" style={{ "--retraso": `${i * 0.08}s` } as React.CSSProperties}>
                  <span className="display t-3" style={{ color: "var(--crema)" }}>0{i + 1}</span>
                  <h3 className="serif t-2" style={{ marginTop: "0.8rem" }}>{titulo}</h3>
                  <p className="suave" style={{ marginTop: "0.6rem", fontSize: "var(--t-pequeno)" }}>{texto}</p>
                </li>
              ))}
            </ol>
            <div className="tira-fotos" style={{ marginTop: "4rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
              <figure className="foto revelar"><img src="/img/granos-800.webp" alt={es ? "Granos de café tostado en primer plano." : "Close-up of roasted coffee beans."} loading="lazy" width={800} height={667} /></figure>
              <figure className="foto revelar"><img src="/img/manos-800.webp" alt={es ? "Manos pegando la etiqueta de Santo Monte en una bolsa, junto a granos de café." : "Hands applying the Santo Monte label to a bag, next to coffee beans."} loading="lazy" width={800} height={1067} /></figure>
            </div>
            <Link className="boton" href={rutas.cafes[lang]} style={{ marginTop: "3rem" }}>{tx.verCafes} <span className="flecha" aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>
      <Pie lang={lang} alterna={alterna} />
      <JsonLd datos={{ "@context": "https://schema.org", "@type": "Place", name: MARCA.finca, address: { "@type": "PostalAddress", addressLocality: MARCA.municipio, addressRegion: MARCA.departamento, addressCountry: "CO" } }} />
    </>
  );
}
