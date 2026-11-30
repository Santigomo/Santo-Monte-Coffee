"use client";

import { useEffect, useState } from "react";
import { Campo, MarcoPanel } from "@/components/admin/Marco";
import { api, ErrorApi, json, type CategoriaPanel } from "@/lib/admin-api";

const VACIA = { nombre: "", nombre_en: "", descripcion: "", descripcion_en: "", modo_vitrina: "grid", activa: true };

export default function Categorias() {
  const [lista, setLista] = useState<CategoriaPanel[]>([]);
  const [editando, setEditando] = useState<Partial<CategoriaPanel> | null>(null);
  const [errores, setErrores] = useState<Record<string, string[]>>({});
  const [mensaje, setMensaje] = useState("");
  const cargar = () => api<CategoriaPanel[]>("categorias").then(setLista);
  useEffect(() => { cargar(); }, []);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!editando) return;
    try {
      await api(editando.id ? `categorias/${editando.id}` : "categorias", { method: editando.id ? "PATCH" : "POST", body: json(editando) });
      setEditando(null); setErrores({}); setMensaje("Guardado."); cargar();
    } catch (err) { if (err instanceof ErrorApi) { setErrores(err.campos); setMensaje(err.message); } }
  }
  async function borrar(c: CategoriaPanel) {
    if (!confirm(`¿Borrar la categoría ${c.nombre}?`)) return;
    try { await api(`categorias/${c.id}`, { method: "DELETE" }); cargar(); } catch (err) { if (err instanceof ErrorApi) setMensaje(err.message); }
  }
  async function mover(i: number, d: -1 | 1) {
    const j = i + d; if (j < 0 || j >= lista.length) return;
    const nueva = [...lista]; [nueva[i], nueva[j]] = [nueva[j], nueva[i]]; setLista(nueva);
    await api("categorias/reordenar", { method: "POST", body: json({ ids: nueva.map((c) => c.id) }) });
  }
  const campo = (k: keyof typeof VACIA, etiqueta: string, ayuda?: string) => (
    <Campo etiqueta={etiqueta} ayuda={ayuda} error={errores[k]}>
      <input value={String(editando?.[k] ?? "")} onChange={(e) => setEditando((x) => ({ ...x, [k]: e.target.value }))} />
    </Campo>
  );

  return (
    <MarcoPanel titulo="Categorías">
      {mensaje && <p className="adm-mensaje" role="status" style={{ marginBottom: "1rem" }}>{mensaje}</p>}
      {editando ? (
        <form className="adm-form" onSubmit={guardar}>
          <fieldset>
            <legend>{editando.id ? "Editar categoría" : "Nueva categoría"}</legend>
            <div className="adm-dos">{campo("nombre", "Nombre")}{campo("nombre_en", "Nombre en inglés")}</div>
            <div className="adm-dos">{campo("descripcion", "Descripción")}{campo("descripcion_en", "Descripción en inglés")}</div>
            <Campo etiqueta="Cómo se muestra en la portada" error={errores.modo_vitrina}>
              <select value={editando.modo_vitrina ?? "grid"} onChange={(e) => setEditando((x) => ({ ...x, modo_vitrina: e.target.value }))}>
                <option value="grid">Grilla de productos</option>
                <option value="proximamente">Próximamente (sin pedido)</option>
              </select>
            </Campo>
            <label className="adm-check"><input type="checkbox" checked={editando.activa ?? true} onChange={(e) => setEditando((x) => ({ ...x, activa: e.target.checked }))} /> Visible en el sitio</label>
          </fieldset>
          <div className="adm-barra-guardar"><button className="boton">Guardar</button><button type="button" className="boton boton--velo" onClick={() => setEditando(null)}>Cancelar</button></div>
        </form>
      ) : (
        <>
          <button type="button" className="boton" style={{ marginBottom: "1.2rem" }} onClick={() => setEditando({ ...VACIA })}>Nueva categoría</button>
          <ul className="adm-lista">
            {lista.map((c, i) => (
              <li key={c.id} className="adm-fila" style={{ gridTemplateColumns: "1fr auto auto auto" }}>
                <span><strong>{c.nombre}</strong><br /><small className="suave">{c.productos_count ?? 0} productos{!c.activa && " · Oculta"}{c.modo_vitrina === "proximamente" && " · Próximamente"}</small></span>
                <button type="button" className="boton boton--velo" style={{ minHeight: 40 }} onClick={() => setEditando(c)}>Editar</button>
                <button type="button" className="boton boton--velo" style={{ minHeight: 40 }} onClick={() => borrar(c)}>Borrar</button>
                <div className="adm-orden"><button type="button" aria-label="Subir" onClick={() => mover(i, -1)}>↑</button><button type="button" aria-label="Bajar" onClick={() => mover(i, 1)}>↓</button></div>
              </li>
            ))}
          </ul>
        </>
      )}
    </MarcoPanel>
  );
}
