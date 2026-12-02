import { Origen } from "@/components/paginas/Origen";
import { rutas } from "@/lib/i18n";
import { metadatos } from "@/lib/seo";

export const metadata = metadatos({
  lang: "es",
  titulo: "Origen · Finca Anaya, Pitalito, Huila",
  descripcion: "El café de Santo Monte viene de Finca Anaya, en Pitalito, Huila, a 1.650 m s. n. m. Selección a mano, procesos lavado y natural, y tostión para mostrar el origen.",
  ruta: rutas.origen.es,
  alterna: rutas.origen.en,
});

export default function Pagina() {
  return <Origen lang="es" />;
}
