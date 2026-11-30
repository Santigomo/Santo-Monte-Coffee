import Link from "next/link";
import { Encabezado } from "@/components/sitio/Encabezado";
import { rutas, t } from "@/lib/i18n";

export default function NoEncontrado() {
  const tx = t("es");
  return (
    <>
      <Encabezado lang="es" alterna={rutas.inicio.en} />
      <main id="contenido" className="seccion seccion--negro" style={{ minHeight: "80svh", display: "grid", placeItems: "center", textAlign: "center" }}>
        <div className="contenedor">
          <img src="/marca/ojo-crema.svg" alt="" width={220} height={124} style={{ margin: "0 auto" }} />
          <h1 className="display t-4" style={{ marginTop: "2rem" }}>404</h1>
          <p className="serif t-2" style={{ marginTop: "1rem", color: "var(--crema)" }}>{tx.noEncontrado}</p>
          <Link className="boton" href={rutas.cafes.es} style={{ marginTop: "2rem" }}>{tx.verCafes}</Link>
        </div>
      </main>
    </>
  );
}
