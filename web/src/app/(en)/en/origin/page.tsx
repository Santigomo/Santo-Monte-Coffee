import { Origen } from "@/components/paginas/Origen";
import { rutas } from "@/lib/i18n";
import { metadatos } from "@/lib/seo";

export const metadata = metadatos({
  lang: "en",
  titulo: "Origin · Finca Anaya, Pitalito, Huila",
  descripcion: "Santo Monte coffee comes from Finca Anaya in Pitalito, Huila, at 1,650 m a.s.l. Hand sorting, washed and natural processing, and a roast designed to reveal origin.",
  ruta: rutas.origen.en,
  alterna: rutas.origen.es,
});

export default function Pagina() {
  return <Origen lang="en" />;
}
