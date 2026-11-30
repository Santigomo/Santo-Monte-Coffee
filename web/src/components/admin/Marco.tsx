"use client";

/** Protege todas las pantallas del panel (sin token válido → login) y dibuja la barra. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { leerToken, salir } from "@/lib/admin-api";

const SECCIONES = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/inventario", label: "Inventario" },
  { href: "/admin/categorias", label: "Categorías" },
  { href: "/admin/sedes", label: "Sedes" },
  { href: "/admin/aviso", label: "Aviso" },
];

export function MarcoPanel({ titulo, children }: { titulo: string; children: ReactNode }) {
  const ruta = usePathname();
  const router = useRouter();
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!leerToken()) router.replace("/admin/login");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el token solo existe en el navegador
    else setListo(true);
  }, [router]);

  if (!listo) return null;
  return (
    <>
      <header className="adm-barra">
        <div className="contenedor">
          <img src="/marca/ojo-sticker-crema.svg" alt="Santo Monte" width={44} height={25} />
          <nav aria-label="Panel">
            {SECCIONES.map((s) => (
              <Link key={s.href} href={s.href} aria-current={ruta === s.href || (s.href !== "/admin" && ruta.startsWith(s.href)) ? "page" : undefined}>{s.label}</Link>
            ))}
            <a href="/" target="_blank" rel="noopener">Ver sitio ↗</a>
            <button type="button" onClick={salir} style={{ background: "none", border: 0, cursor: "pointer", opacity: 0.8, fontSize: "inherit", padding: "0.5rem 0.8rem" }}>Salir</button>
          </nav>
        </div>
      </header>
      <main className="contenedor adm-main">
        <h1 className="display t-3">{titulo}</h1>
        {children}
      </main>
    </>
  );
}

/** Campo de formulario con su error de validación (422 de Laravel) al lado. */
export function Campo({ etiqueta, ayuda, error, children }: { etiqueta: string; ayuda?: string; error?: string[]; children: ReactNode }) {
  return (
    <label className="adm-campo">
      <span>{etiqueta}</span>
      {children}
      {ayuda && <small>{ayuda}</small>}
      {error?.map((e) => <span key={e} className="error" role="alert">{e}</span>)}
    </label>
  );
}
