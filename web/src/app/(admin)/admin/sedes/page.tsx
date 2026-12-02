"use client";

import { useEffect, useState } from "react";
import { Campo, MarcoPanel } from "@/components/admin/Marco";
import { api, ErrorApi, json, type SedePanel } from "@/lib/admin-api";

const CAMPOS: [keyof SedePanel, string][] = [["nombre", "Nombre"], ["ciudad", "Ciudad"], ["barrio", "Barrio"], ["direccion", "Dirección"], ["horario", "Horario"], ["telefono", "Teléfono"], ["whatsapp", "WhatsApp"]];

export default function Sedes() {
  const [lista, setLista] = useState<SedePanel[]>([]);
  const [editando, setEditando] = useState<Partial<SedePanel> | null>(null);
  const [errores, setErrores] = useState<Record<string, string[]>>({});
  const [mensaje, setMensaje] = useState("");
  const cargar = () => api<SedePanel[]>("sedes").then(setLista);
  useEffect(() => { cargar(); }, []);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!editando) return;
    try {
      await api(editando.id ? `sedes/${editando.id}` : "sedes", { method: editando.id ? "PATCH" : "POST", body: json(editando) });
      setEditando(null); setErrores({}); setMensaje("Guardado."); cargar();
    } catch (err) { if (err instanceof ErrorApi) { setErrores(err.campos); setMensaje(err.message); } }
  }
  async function borrar(s: SedePanel) {
    if (!confirm(`¿Borrar la sede ${s.nombre}? Se pierde su inventario.`)) return;
    try { await api(`sedes/${s.id}`, { method: "DELETE" }); cargar(); } catch (err) { if (err instanceof ErrorApi) setMensaje(err.message); }
  }

  return (
    <MarcoPanel titulo="Sedes">
      <p className="suave" style={{ marginBottom: "1rem" }}>Lugares donde guardas bolsas. Cada sede tiene su columna en Inventario.</p>
      {mensaje && <p className="adm-mensaje" role="status" style={{ marginBottom: "1rem" }}>{mensaje}</p>}
      {editando ? (
        <form className="adm-form" onSubmit={guardar}>
          <fieldset>
            <legend>{editando.id ? "Editar sede" : "Nueva sede"}</legend>
            <div className="adm-dos">
              {CAMPOS.map(([k, etiqueta]) => (
                <Campo key={k} etiqueta={etiqueta} error={errores[k]}>
                  <input value={String(editando[k] ?? "")} onChange={(e) => setEditando((x) => ({ ...x, [k]: e.target.value }))} />
                </Campo>
              ))}
            </div>
            <label className="adm-check"><input type="checkbox" checked={editando.principal ?? false} onChange={(e) => setEditando((x) => ({ ...x, principal: e.target.checked }))} /> Sede principal</label>
            <label className="adm-check"><input type="checkbox" checked={editando.activa ?? true} onChange={(e) => setEditando((x) => ({ ...x, activa: e.target.checked }))} /> Activa</label>
          </fieldset>
          <div className="adm-barra-guardar"><button className="boton">Guardar</button><button type="button" className="boton boton--velo" onClick={() => setEditando(null)}>Cancelar</button></div>
        </form>
      ) : (
        <>
          <button type="button" className="boton" style={{ marginBottom: "1.2rem" }} onClick={() => setEditando({ activa: true })}>Nueva sede</button>
          <ul className="adm-lista">
            {lista.map((s) => (
              <li key={s.id} className="adm-fila" style={{ gridTemplateColumns: "1fr auto auto" }}>
                <span><strong>{s.nombre}</strong>{s.principal && " · Principal"}<br /><small className="suave">{[s.direccion, s.barrio, s.ciudad].filter(Boolean).join(", ") || "Sin dirección"}</small></span>
                <button type="button" className="boton boton--velo" style={{ minHeight: 40 }} onClick={() => setEditando(s)}>Editar</button>
                <button type="button" className="boton boton--velo" style={{ minHeight: 40 }} onClick={() => borrar(s)}>Borrar</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </MarcoPanel>
  );
}
