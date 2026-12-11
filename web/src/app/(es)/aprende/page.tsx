import { Aprende } from "@/components/paginas/Aprende";
import { rutas } from "@/lib/i18n";
import { metadatos } from "@/lib/seo";

// Las recetas enlazan a las fichas de los cafés: se regenera como mucho cada 60 s.
export const revalidate = 60;

export const metadata = metadatos({
  lang: "es",
  titulo: "La montaña no miente · Aprende de café de especialidad",
  descripcion: "Seis lecciones para diferenciar un café comercial de uno de especialidad, y nuestras recetas de V60.",
  ruta: rutas.aprende.es,
  alterna: rutas.aprende.en,
  tipo: "article",
});

export default function Pagina() {
  return <Aprende lang="es" />;
}
