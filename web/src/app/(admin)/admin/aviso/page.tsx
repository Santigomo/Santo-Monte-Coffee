"use client";

import { useEffect, useState } from "react";
import { Campo, MarcoPanel } from "@/components/admin/Marco";
import { api, ErrorApi, json } from "@/lib/admin-api";

interface AvisoPanel { etiqueta: string | null; texto: string; texto_en: string | null; cta_texto: string | null; cta_texto_en: string | null; cta_url: string | null; activo: boolean }

export default function Aviso() {
  const [a, setA] = useState<AvisoPanel | null>(null);
  const [errores, setErrores] = useState<Record<string, string[]>>({});
  const [mensaje, setMensaje] = useState("");
  useEffect(() => { api<AvisoPanel>("aviso").then(setA); }, []);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    try { setA(await api<AvisoPanel>("aviso", { method: "PATCH", body: json(a) })); setErrores({}); setMensaje("Guardado. Se ve en la parte superior del sitio."); }
    catch (err) { if (err instanceof ErrorApi) { setErrores(err.campos); setMensaje(err.message); } }
  }
  if (!a) return <MarcoPanel titulo="Aviso"><p>Cargando…</p></MarcoPanel>;
  const campo = (k: keyof AvisoPanel, etiqueta: string, ayuda?: string) => (
    <Campo etiqueta={etiqueta} ayuda={ayuda} error={errores[k]}>
      <input value={String(a[k] ?? "")} onChange={(e) => setA({ ...a, [k]: e.target.value })} />
    </Campo>
  );

  return (
    <MarcoPanel titulo="Aviso">
      <form className="adm-form" onSubmit={guardar}>
        <fieldset>
          <legend>Banda superior del sitio</legend>
          <label className="adm-check"><input type="checkbox" checked={a.activo} onChange={(e) => setA({ ...a, activo: e.target.checked })} /> Mostrar el aviso</label>
          {campo("etiqueta", "Etiqueta", "Corta. Ej.: Lote 2")}
          <div className="adm-dos">{campo("texto", "Texto")}{campo("texto_en", "Texto en inglés")}</div>
          <div className="adm-dos">{campo("cta_texto", "Texto del enlace (opcional)")}{campo("cta_texto_en", "Texto del enlace en inglés")}</div>
          {campo("cta_url", "Enlace (opcional)", "Ej.: /producto/caturra-lavado")}
          <p className="suave" style={{ fontSize: "var(--t-pequeno)" }}>Si alguien cierra el aviso no lo vuelve a ver, salvo que cambies el texto.</p>
        </fieldset>
        {mensaje && <p className="adm-mensaje" role="status">{mensaje}</p>}
        <div className="adm-barra-guardar"><button className="boton">Guardar</button></div>
      </form>
    </MarcoPanel>
  );
}
