"use client";

import { useEffect, useState } from "react";
import { MarcoPanel } from "@/components/admin/Marco";
import { api, json, type ProductoPanel, type SedePanel } from "@/lib/admin-api";

/** Tabla producto × sede para editar el stock en línea. Los servicios no aparecen. */
export default function Inventario() {
  const [productos, setProductos] = useState<ProductoPanel[]>([]);
  const [sedes, setSedes] = useState<SedePanel[]>([]);
  const [guardado, setGuardado] = useState<string>("");

  useEffect(() => {
    api<ProductoPanel[]>("productos").then((p) => setProductos(p.filter((x) => x.controla_stock && !x.proximamente)));
    api<SedePanel[]>("sedes").then(setSedes);
  }, []);

  async function guardar(p: ProductoPanel, sedeId: number, valor: string) {
    const cantidad = Math.max(0, parseInt(valor || "0", 10));
    if (p.stock_por_sede[sedeId] === cantidad) return;
    const actualizado = await api<ProductoPanel>(`productos/${p.id}/stock`, { method: "PATCH", body: json({ stock: { [sedeId]: cantidad } }) });
    setProductos((lista) => lista.map((x) => (x.id === p.id ? actualizado : x)));
    setGuardado(`${p.nombre}: guardado`);
  }

  return (
    <MarcoPanel titulo="Inventario">
      <p className="suave" style={{ marginBottom: "1rem" }}>Escribe la cantidad de bolsas y sal del campo: se guarda solo. En el sitio nunca se ven las cifras, solo “Últimas bolsas” o “Agotado”.</p>
      <p role="status" className="suave" style={{ minHeight: "1.5em" }}>{guardado}</p>
      <div className="adm-tabla-wrap">
        <table className="adm-tabla">
          <thead><tr><th>Producto</th>{sedes.map((s) => <th key={s.id}>{s.nombre}</th>)}<th>Total</th><th>Estado</th></tr></thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.nombre} {p.proceso ?? ""}</td>
                {sedes.map((s) => (
                  <td key={s.id}>
                    <input type="number" min={0} inputMode="numeric" aria-label={`${p.nombre} en ${s.nombre}`} defaultValue={p.stock_por_sede[s.id] ?? 0} onBlur={(e) => guardar(p, s.id, e.target.value)} />
                  </td>
                ))}
                <td><strong>{p.stock_total}</strong></td>
                <td>{p.agotado ? "Agotado" : p.por_acabarse ? "Por acabarse" : "Disponible"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MarcoPanel>
  );
}
