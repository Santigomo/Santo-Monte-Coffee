"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Campo, MarcoPanel } from "@/components/admin/Marco";
import { api, ErrorApi, subir, urlArchivo, type CategoriaPanel, type ProductoPanel } from "@/lib/admin-api";

type Form = Record<string, string | boolean>;

const TEXTOS = ["nombre", "nombre_en", "proceso", "titular", "titular_en", "descripcion", "descripcion_en", "perfil", "perfil_en", "para_ti_si", "para_ti_si_en", "finca", "productor", "region", "altitud_msnm", "stock_minimo", "categoria_id"] as const;
const BOOLEANOS = ["activo", "es_cafe", "controla_stock", "limitado", "proximamente", "destacado", "es_kit"] as const;

function aFormulario(p?: ProductoPanel): Form {
  const f: Form = { notas: (p?.notas ?? []).join(", "), notas_en: (p?.notas_en ?? []).join(", "), presentaciones: (p?.presentaciones ?? [250]).join(", ") };
  for (const k of TEXTOS) f[k] = p?.[k] != null ? String(p[k]) : k === "stock_minimo" ? "3" : "";
  for (const k of BOOLEANOS) f[k] = p ? Boolean(p[k]) : ["activo", "es_cafe", "controla_stock"].includes(k);
  return f;
}

export default function EditarProducto() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const esNuevo = id === "nuevo";
  const [producto, setProducto] = useState<ProductoPanel | undefined>();
  const [categorias, setCategorias] = useState<CategoriaPanel[]>([]);
  const [f, setF] = useState<Form>(aFormulario());
  const [bolsa, setBolsa] = useState<File | null>(null);
  const [medios, setMedios] = useState<File[]>([]);
  const [errores, setErrores] = useState<Record<string, string[]>>({});
  const creado = useSearchParams().get("creado") === "1";
  const [mensaje, setMensaje] = useState<{ texto: string; error?: boolean } | null>(creado ? { texto: "Producto creado. Ya puedes ajustar su inventario." } : null);
  const [progreso, setProgreso] = useState<number | null>(null);

  useEffect(() => {
    api<CategoriaPanel[]>("categorias").then((c) => {
      setCategorias(c);
      if (esNuevo && c[0]) setF((x) => ({ ...x, categoria_id: x.categoria_id || String(c[0].id) }));
    });
    if (!esNuevo) api<ProductoPanel>(`productos/${id}`).then((p) => { setProducto(p); setF(aFormulario(p)); });
  }, [id, esNuevo]);

  const cambiar = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setErrores({});
    setMensaje(null);
    const datos = new FormData();
    for (const [k, v] of Object.entries(f)) datos.append(k, typeof v === "boolean" ? (v ? "1" : "0") : v);
    if (bolsa) datos.append("bolsa_archivo", bolsa);
    medios.forEach((m) => datos.append("medios_nuevos[]", m));
    // PHP no lee multipart en PATCH: se manda POST con _method=PATCH.
    if (!esNuevo) datos.append("_method", "PATCH");
    try {
      setProgreso(0);
      const p = await subir<ProductoPanel>(esNuevo ? "productos" : `productos/${id}`, datos, setProgreso);
      setProgreso(null);
      setBolsa(null);
      setMedios([]);
      setMensaje({ texto: "Guardado. El sitio se actualiza en unos segundos." });
      if (esNuevo) router.replace(`/admin/productos/${p.id}?creado=1`);
      else { setProducto(p); setF(aFormulario(p)); }
    } catch (err) {
      setProgreso(null);
      if (err instanceof ErrorApi) { setErrores(err.campos); setMensaje({ texto: err.message, error: true }); }
    }
  }

  async function borrarMedio(medioId: number) {
    if (!confirm("¿Borrar esta foto o video?")) return;
    await api(`medios/${medioId}`, { method: "DELETE" });
    setProducto((p) => p && { ...p, medios: p.medios.filter((m) => m.id !== medioId) });
  }

  async function borrar() {
    if (!producto || !confirm(`¿Borrar ${producto.nombre} para siempre? Si solo quieres esconderlo, desmarca "Visible en el sitio".`)) return;
    await api(`productos/${producto.id}`, { method: "DELETE" });
    router.replace("/admin/productos");
  }

  const texto = (k: string, etiqueta: string, ayuda?: string, tipo = "text") => (
    <Campo etiqueta={etiqueta} ayuda={ayuda} error={errores[k]}>
      <input type={tipo} value={String(f[k] ?? "")} onChange={cambiar(k)} inputMode={tipo === "number" ? "numeric" : undefined} />
    </Campo>
  );
  const area = (k: string, etiqueta: string, ayuda?: string) => (
    <Campo etiqueta={etiqueta} ayuda={ayuda} error={errores[k]}><textarea value={String(f[k] ?? "")} onChange={cambiar(k)} /></Campo>
  );
  const check = (k: string, etiqueta: string) => (
    <label className="adm-check"><input type="checkbox" checked={Boolean(f[k])} onChange={cambiar(k)} /> {etiqueta}</label>
  );

  if (!esNuevo && !producto) return <MarcoPanel titulo="Producto"><p>Cargando…</p></MarcoPanel>;

  return (
    <MarcoPanel titulo={esNuevo ? "Nuevo producto" : `${producto!.nombre} ${producto!.proceso ?? ""}`}>
      <form className="adm-form" onSubmit={guardar}>
        <fieldset>
          <legend>Lo básico</legend>
          <div className="adm-dos">
            {texto("nombre", "Nombre (variedad)")}
            {texto("nombre_en", "Nombre en inglés", "Ej.: Borbón Rosado → Pink Bourbon")}
          </div>
          <div className="adm-dos">
            <Campo etiqueta="Categoría" error={errores.categoria_id}>
              <select value={String(f.categoria_id)} onChange={cambiar("categoria_id")}>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Proceso" error={errores.proceso}>
              <select value={String(f.proceso)} onChange={cambiar("proceso")}>
                <option value="">—</option><option value="lavado">Lavado</option><option value="natural">Natural</option><option value="honey">Honey</option>
              </select>
            </Campo>
          </div>
          {check("activo", "Visible en el sitio")}
          {check("limitado", "Edición limitada")}
          {check("proximamente", "Próximamente (se muestra sin pedido, con botón de aviso)")}
        </fieldset>

        <fieldset>
          <legend>Textos</legend>
          <div className="adm-dos">{texto("titular", "Titular")}{texto("titular_en", "Titular en inglés")}</div>
          {area("descripcion", "Historia", "Separa los párrafos con una línea en blanco.")}
          {area("descripcion_en", "Historia en inglés")}
          <div className="adm-dos">{texto("perfil", "Perfil", "Ej.: Lo dulce y clásico")}{texto("perfil_en", "Perfil en inglés")}</div>
          <div className="adm-dos">{texto("para_ti_si", "Para ti si…", "Ej.: Te gusta la miel y el durazno")}{texto("para_ti_si_en", "Para ti si… (inglés)")}</div>
          <div className="adm-dos">{texto("notas", "Notas de taza", "Separadas por comas")}{texto("notas_en", "Notas en inglés")}</div>
        </fieldset>

        <fieldset>
          <legend>Café e inventario</legend>
          {check("es_cafe", "Es café (muestra la ficha técnica)")}
          <div className="adm-dos">{texto("productor", "Productor")}{texto("finca", "Finca")}</div>
          <div className="adm-dos">{texto("region", "Origen", "Ej.: Pitalito, Huila")}{texto("altitud_msnm", "Altura (m s. n. m.)", undefined, "number")}</div>
          <div className="adm-dos">{texto("presentaciones", "Presentaciones en gramos", "Separadas por comas. Ej.: 250")}{texto("stock_minimo", "Aviso de “últimas bolsas” desde", "Cantidad total en todas las sedes", "number")}</div>
          {check("controla_stock", "Lleva inventario (desmárcalo para servicios)")}
          <p className="suave" style={{ fontSize: "var(--t-pequeno)" }}>Las cantidades se ajustan en <a className="enlace" href="/admin/inventario">Inventario</a>. El precio no se publica.</p>
        </fieldset>

        <fieldset>
          <legend>Fotos</legend>
          <Campo etiqueta="Bolsa recortada (PNG con fondo transparente)" ayuda="Siempre la bolsa completa, sin cortes." error={errores.bolsa_archivo}>
            {producto?.bolsa_url && <img src={urlArchivo(producto.bolsa_url)} alt="" style={{ width: 90, height: "auto" }} />}
            <input type="file" accept="image/png,image/webp" onChange={(e) => setBolsa(e.target.files?.[0] ?? null)} />
          </Campo>
          {producto && producto.medios.length > 0 && (
            <div className="adm-medios">
              {producto.medios.map((m) => (
                <figure key={m.id}>
                  {m.tipo === "video" ? <video src={urlArchivo(m.url)} poster={urlArchivo(m.poster_url)} muted /> : <img src={urlArchivo(m.url)} alt="" />}
                  <button type="button" aria-label="Borrar" onClick={() => borrarMedio(m.id)}>×</button>
                </figure>
              ))}
            </div>
          )}
          <Campo etiqueta="Agregar fotos o videos" ayuda="Se optimizan solos (las fotos quedan en WebP y los videos en MP4 liviano)." error={errores["medios_nuevos.0"] ?? errores.medios_nuevos}>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm" onChange={(e) => setMedios(Array.from(e.target.files ?? []))} />
          </Campo>
        </fieldset>

        {mensaje && <p className={`adm-mensaje${mensaje.error ? " adm-mensaje--error" : ""}`} role="status">{mensaje.texto}</p>}
        <div className="adm-barra-guardar">
          <button className="boton" disabled={progreso !== null}>{progreso !== null ? `Subiendo… ${progreso}%` : "Guardar"}</button>
          {progreso !== null && <div className="adm-progreso" aria-hidden="true"><div style={{ width: `${progreso}%` }} /></div>}
          {producto && <a className="boton boton--velo" href={`/producto/${producto.slug}`} target="_blank" rel="noopener">Ver en el sitio ↗</a>}
          {producto && <button type="button" className="boton boton--peligro" onClick={borrar}>Borrar</button>}
        </div>
      </form>
    </MarcoPanel>
  );
}
