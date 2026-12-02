import { revalidatePath } from "next/cache";
import { timingSafeEqual, createHash } from "node:crypto";

/**
 * Laravel llama aquí después de cada cambio del panel (Sitio::revalidar).
 * Regenera todas las páginas del sitio para que el dueño vea el cambio al recargar.
 */
export async function POST(request: Request) {
  const esperado = process.env.REVALIDAR_SECRETO ?? "";
  const recibido = request.headers.get("x-revalidar-secreto") ?? "";
  const igual = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
  if (!esperado || !igual(esperado, recibido)) return Response.json({ ok: false }, { status: 401 });
  revalidatePath("/", "layout"); // incluye /, /en, las fichas y el sitemap
  return Response.json({ ok: true, revalidado: new Date().toISOString() });
}
