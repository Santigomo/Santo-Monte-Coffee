"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MarcoPanel } from "@/components/admin/Marco";
import { api } from "@/lib/admin-api";

interface Estado { id: number; nombre: string; proceso: string | null; stock: number }
interface Resumen { activos: number; agotados: Estado[]; por_acabarse: Estado[] }

export default function PanelResumen() {
  const [r, setR] = useState<Resumen | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { api<Resumen>("productos/resumen").then(setR).catch((e) => setError(e.message)); }, []);

  const lista = (items: Estado[]) =>
    items.length ? (
      <ul className="adm-lista" style={{ marginTop: "0.8rem" }}>
        {items.map((p) => <li key={p.id}><Link className="enlace" href={`/admin/productos/${p.id}`}>{p.nombre} {p.proceso ?? ""}</Link> · {p.stock} bolsas</li>)}
      </ul>
    ) : <p className="suave" style={{ marginTop: "0.6rem" }}>Ninguno.</p>;

  return (
    <MarcoPanel titulo="Resumen">
      {error && <p className="adm-mensaje adm-mensaje--error">{error}</p>}
      {r && (
        <div className="adm-resumen">
          <div className="adm-tarjeta"><p className="etiqueta">Productos activos</p><p className="display numero">{r.activos}</p></div>
          <div className="adm-tarjeta"><p className="etiqueta">Agotados</p><p className="display numero">{r.agotados.length}</p>{lista(r.agotados)}</div>
          <div className="adm-tarjeta"><p className="etiqueta">Por acabarse</p><p className="display numero">{r.por_acabarse.length}</p>{lista(r.por_acabarse)}</div>
        </div>
      )}
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "2rem" }}>
        <Link className="boton" href="/admin/productos/nuevo">Nuevo producto</Link>
        <Link className="boton boton--velo" href="/admin/inventario">Ajustar inventario</Link>
      </div>
    </MarcoPanel>
  );
}
