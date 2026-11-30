import type { Metadata } from "next";
import { clasesFuentes } from "@/lib/fuentes";
import "./globals.css";

// Hay tres layouts raíz (es, en, panel): esta es la 404 para URLs que no coinciden con ninguno.
export const metadata: Metadata = { title: "404 · Santo Monte", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="es-CO" className={clasesFuentes}>
      <body>
        <main className="seccion seccion--negro" style={{ minHeight: "100svh", display: "grid", placeItems: "center", textAlign: "center" }}>
          <div className="contenedor">
            <img src="/marca/ojo-crema.svg" alt="" width={220} height={124} style={{ margin: "0 auto" }} />
            <h1 className="display t-4" style={{ marginTop: "2rem" }}>404</h1>
            <p className="serif t-2" style={{ marginTop: "1rem", color: "var(--crema)" }}>El monte no vio esta página.</p>
            <p className="suave" lang="en" style={{ marginTop: "0.5rem" }}>The mountain never saw this page.</p>
            {/* Enlace normal a propósito: esta página vive fuera de los layouts y debe recargar en el layout de español. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="boton" href="/" style={{ marginTop: "2rem" }}>Santo Monte</a>
          </div>
        </main>
      </body>
    </html>
  );
}
