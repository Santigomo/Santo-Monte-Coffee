import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Login del panel: contraseña → token. La contraseña vive solo en el servidor de Next
 * (ADMIN_PASSWORD) y nunca llega al backend ni al código del navegador.
 * Máximo 5 intentos fallidos por IP cada 15 minutos.
 */
const fallos = new Map<string, { n: number; desde: number }>();
const VENTANA = 15 * 60 * 1000;
const MAX_FALLOS = 5;

const hash = (s: string) => createHash("sha256").update(s).digest();

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  const ahora = Date.now();
  const registro = fallos.get(ip);
  if (registro && ahora - registro.desde < VENTANA && registro.n >= MAX_FALLOS) {
    return Response.json({ message: "Demasiados intentos. Espera 15 minutos." }, { status: 429 });
  }

  const esperado = process.env.ADMIN_PASSWORD ?? "";
  const token = process.env.ADMIN_TOKEN ?? "";
  if (!esperado || !token) return Response.json({ message: "El panel no está configurado (ADMIN_PASSWORD / ADMIN_TOKEN)." }, { status: 503 });

  const { password } = (await request.json().catch(() => ({}))) as { password?: string };
  // sha256 + timingSafeEqual: compara en tiempo constante aunque las longitudes difieran.
  if (typeof password !== "string" || !timingSafeEqual(hash(password), hash(esperado))) {
    const r = registro && ahora - registro.desde < VENTANA ? registro : { n: 0, desde: ahora };
    fallos.set(ip, { n: r.n + 1, desde: r.desde });
    return Response.json({ message: "Contraseña incorrecta." }, { status: 401 });
  }
  fallos.delete(ip);
  return Response.json({ token });
}
