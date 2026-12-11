import Link from "next/link";
import { tr, type Lang, type Producto } from "@/lib/catalogo";
import { procesoTexto, rutaProducto, t } from "@/lib/i18n";

/**
 * La tarjeta NO agrega al pedido: lleva a la ficha, donde se ven las notas y la
 * disponibilidad, y desde ahí se agrega. Toda la tarjeta es clickeable (::after del enlace).
 */
export function TarjetaCafe({ producto, lang, indice }: { producto: Producto; lang: Lang; indice: number }) {
  const tx = t(lang);
  const nombre = tr(producto.nombre, producto.nombre_en, lang);
  const notas = lang === "en" && producto.notas_en.length ? producto.notas_en : producto.notas;
  return (
    <article className={`tarjeta revelar${producto.agotado ? " tarjeta--agotada" : ""}`} style={{ "--retraso": `${indice * 0.06}s` } as React.CSSProperties}>
      <div className="tarjeta__estado">
        {producto.limitado && <span className="pildora pildora--acento">{tx.limitado}</span>}
        {producto.agotado && <span className="pildora">{tx.agotado}</span>}
        {!producto.agotado && producto.por_acabarse && <span className="pildora">{tx.porAcabarse}</span>}
      </div>
      <div className="tarjeta__bolsa">
        {producto.bolsa && <img src={producto.bolsa} alt="" width={300} height={460} loading="lazy" decoding="async" />}
        {producto.portada?.url && producto.portada.tipo === "imagen" && (
          // Al pasar el puntero se ve la bolsa en contexto. Solo en pantallas con puntero:
          // en el celular <picture> cae en un GIF de 1 px y la foto nunca se descarga.
          <picture className="tarjeta__foto">
            <source media="(hover: hover) and (min-width: 800px)" srcSet={producto.portada.url} />
            <img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="" width={600} height={750} loading="lazy" decoding="async" />
          </picture>
        )}
      </div>
      <h3>
        <Link href={rutaProducto(producto.slug, lang)}>
          <span className="serif t-2" style={{ display: "block" }}>{nombre}</span>
          <span className="display tarjeta__proceso t-1" style={{ display: "block" }}>{procesoTexto(producto.proceso, lang)}</span>
        </Link>
      </h3>
      {tr(producto.perfil, producto.perfil_en, lang) && <p className="tarjeta__perfil">{tr(producto.perfil, producto.perfil_en, lang)}</p>}
      {notas.length > 0 && <p className="tarjeta__notas">{notas.join(" · ")}</p>}
      <div className="tarjeta__pie">
        <span className="suave">{producto.presentaciones.map((g) => `${g} g`).join(" · ")}</span>
        <span className="display">{tx.precio}</span>
      </div>
    </article>
  );
}
