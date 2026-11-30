"use client";

/**
 * Banda de anuncios editable desde el panel. Si la persona la cierra no vuelve a verla,
 * pero se recuerda con un HASH DEL TEXTO, no con el id: el panel edita siempre la misma
 * fila, así que un aviso nuevo reutilizaría el id y nadie que cerró el anterior lo vería.
 */
import { useEffect, useState } from "react";
import { tr, type Aviso as AvisoT, type Lang } from "@/lib/catalogo";

function hash(texto: string) {
  let h = 0;
  for (let i = 0; i < texto.length; i++) h = (Math.imul(31, h) + texto.charCodeAt(i)) | 0;
  return String(h);
}

export function Aviso({ aviso, lang }: { aviso: AvisoT | null; lang: Lang }) {
  const [visible, setVisible] = useState(false);
  const texto = aviso ? tr(aviso.texto, aviso.texto_en, lang) : "";
  const clave = `sm-aviso-${hash(texto)}`;

  useEffect(() => {
    if (!texto) return;
    let cerrado = false;
    try {
      cerrado = localStorage.getItem(clave) === "1";
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depende de localStorage
    setVisible(!cerrado);
  }, [texto, clave]);

  if (!aviso || !visible) return null;
  const cta = tr(aviso.cta_texto, aviso.cta_texto_en, lang);
  return (
    <div className="aviso" role="region" aria-label={lang === "es" ? "Aviso" : "Notice"}>
      <div className="contenedor">
        {aviso.etiqueta && <strong style={{ letterSpacing: "0.14em", textTransform: "uppercase" }}>{aviso.etiqueta}</strong>}
        <span>{texto}</span>
        {cta && aviso.cta_url && <a className="enlace" href={aviso.cta_url}>{cta}</a>}
        <button type="button" aria-label={lang === "es" ? "Cerrar aviso" : "Close notice"} onClick={() => { try { localStorage.setItem(clave, "1"); } catch {} setVisible(false); }}>×</button>
      </div>
    </div>
  );
}
