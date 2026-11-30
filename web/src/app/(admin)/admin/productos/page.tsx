"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MarcoPanel } from "@/components/admin/Marco";
import { api, json, urlArchivo, type ProductoPanel } from "@/lib/admin-api";

export default function Productos() {
  const [productos, setProductos] = useState<ProductoPanel[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { api<ProductoPanel[]>("productos").then(setProductos).catch((e) => setError(e.message)); }, []);

  // Reordenar con flechas (cómodo en el celular) y guardar el nuevo orden de una vez.
  async function mover(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= productos.length) return;
    const nuevo = [...productos];
    [nuevo[i], nuevo[j]] = [nuevo[j], nuevo[i]];
    setProductos(nuevo);
    await api("productos/reordenar", { method: "POST", body: json({ ids: nuevo.map((p) => p.id) }) }).catch((e) => setError(e.message));
  }

  return (
    <MarcoPanel titulo="Productos">
      <Link className="boton" href="/admin/productos/nuevo" style={{ marginBottom: "1.2rem" }}>Nuevo producto</Link>
      {error && <p className="adm-mensaje adm-mensaje--error">{error}</p>}
      <ul className="adm-lista">
        {productos.map((p, i) => (
          <li key={p.id} className="adm-fila" style={{ gridTemplateColumns: "48px 1fr auto auto" }}>
            {p.bolsa_url || p.medios[0] ? <img src={urlArchivo(p.bolsa_url ?? p.medios[0]?.url)} alt="" /> : <span />}
            <Link href={`/admin/productos/${p.id}`}>
              <strong>{p.nombre} {p.proceso ?? ""}</strong>
              <br />
              <small className="suave">
                {p.categoria?.nombre} · {p.proximamente ? "Próximamente" : p.controla_stock ? `${p.stock_total} bolsas` : "Sin inventario"}
                {!p.activo && " · Oculto"}{p.agotado && " · Agotado"}{p.por_acabarse && " · Por acabarse"}
              </small>
            </Link>
            <Link className="boton boton--velo" style={{ minHeight: 40, padding: "0.5em 0.9em" }} href={`/admin/productos/${p.id}`}>Editar</Link>
            <div className="adm-orden">
              <button type="button" aria-label={`Subir ${p.nombre}`} onClick={() => mover(i, -1)}>↑</button>
              <button type="button" aria-label={`Bajar ${p.nombre}`} onClick={() => mover(i, 1)}>↓</button>
            </div>
          </li>
        ))}
      </ul>
    </MarcoPanel>
  );
}
