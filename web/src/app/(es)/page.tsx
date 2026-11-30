import { Inicio } from "@/components/paginas/Inicio";
import { rutas } from "@/lib/i18n";
import { metadatos } from "@/lib/seo";

// ISR: se sirve desde caché y se regenera como mucho cada 60 s (o al guardar en el panel).
export const revalidate = 60;
export const metadata = metadatos({ lang: "es", ruta: rutas.inicio.es, alterna: rutas.inicio.en });

export default function Pagina() {
  return <Inicio lang="es" />;
}
