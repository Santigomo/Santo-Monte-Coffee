import { Aprende } from "@/components/paginas/Aprende";
import { rutas } from "@/lib/i18n";
import { metadatos } from "@/lib/seo";

// Las recetas enlazan a las fichas de los cafés: se regenera como mucho cada 60 s.
export const revalidate = 60;

export const metadata = metadatos({
  lang: "en",
  titulo: "The mountain doesn’t lie · Learn about specialty coffee",
  descripcion: "Six lessons on telling commercial coffee from specialty coffee, plus our V60 recipes.",
  ruta: rutas.aprende.en,
  alterna: rutas.aprende.es,
  tipo: "article",
});

export default function Pagina() {
  return <Aprende lang="en" />;
}
