/**
 * Cliente del panel. Agrega el token a cada llamada y, ante un 401, borra el token
 * y manda al login. El token se guarda en localStorage con vencimiento de 30 días:
 * el dueño administra desde el celular y con sessionStorage tendría que entrar cada vez.
 */
const CLAVE = "sm-admin-token";
const DIAS = 30;

export function guardarToken(token: string) {
  localStorage.setItem(CLAVE, JSON.stringify({ token, vence: Date.now() + DIAS * 864e5 }));
}

export function leerToken(): string | null {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? "null") as { token: string; vence: number } | null;
    if (!d || d.vence < Date.now()) return null;
    return d.token;
  } catch {
    return null;
  }
}

export function salir() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {}
  // Recarga completa a propósito: se llama desde utilidades sin router y debe borrar todo el estado del panel.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = "/admin/login";
}

/** Error de la API con los mensajes de validación de Laravel (422) por campo. */
export class ErrorApi extends Error {
  constructor(message: string, public estado: number, public campos: Record<string, string[]> = {}) {
    super(message);
  }
}

export async function api<T = unknown>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = leerToken();
  if (!token) {
    salir();
    throw new ErrorApi("Sin sesión", 401);
  }
  const esFormData = opciones.body instanceof FormData;
  const res = await fetch(`/api-tienda/admin/${ruta}`, {
    ...opciones,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(opciones.body && !esFormData ? { "Content-Type": "application/json" } : {}),
      ...opciones.headers,
    },
  });
  if (res.status === 401) {
    salir();
    throw new ErrorApi("La sesión venció", 401);
  }
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new ErrorApi(datos.message ?? `Error ${res.status}`, res.status, datos.errors ?? {});
  return datos as T;
}

export const json = (cuerpo: unknown) => JSON.stringify(cuerpo);

/** Subida con progreso (los videos tardan): fetch no informa el avance, XHR sí. */
export function subir<T>(ruta: string, datos: FormData, alProgreso: (pct: number) => void): Promise<T> {
  return new Promise((resolver, rechazar) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api-tienda/admin/${ruta}`);
    xhr.setRequestHeader("Accept", "application/json");
    xhr.setRequestHeader("Authorization", `Bearer ${leerToken() ?? ""}`);
    xhr.upload.onprogress = (e) => e.lengthComputable && alProgreso(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      const r = (() => { try { return JSON.parse(xhr.responseText); } catch { return {}; } })();
      if (xhr.status === 401) return salir();
      if (xhr.status >= 200 && xhr.status < 300) resolver(r as T);
      else rechazar(new ErrorApi(r.message ?? `Error ${xhr.status}`, xhr.status, r.errors ?? {}));
    };
    xhr.onerror = () => rechazar(new ErrorApi("No hay conexión con el servidor", 0));
    xhr.send(datos);
  });
}

export interface ProductoPanel {
  id: number;
  categoria_id: number;
  nombre: string;
  nombre_en: string | null;
  slug: string;
  proceso: string | null;
  titular: string | null;
  titular_en: string | null;
  descripcion: string | null;
  descripcion_en: string | null;
  perfil: string | null;
  perfil_en: string | null;
  para_ti_si: string | null;
  para_ti_si_en: string | null;
  notas: string[] | null;
  notas_en: string[] | null;
  presentaciones: number[] | null;
  precio_cop: number | null;
  controla_stock: boolean;
  stock_minimo: number;
  es_cafe: boolean;
  finca: string | null;
  productor: string | null;
  region: string | null;
  altitud_msnm: number | null;
  es_kit: boolean;
  proximamente: boolean;
  limitado: boolean;
  activo: boolean;
  destacado: boolean;
  orden: number;
  bolsa_url: string | null;
  medios: { id: number; tipo: string; url: string; poster_url: string | null; orden: number }[];
  stock_por_sede: Record<string, number>;
  stock_total: number;
  agotado: boolean;
  por_acabarse: boolean;
  categoria?: { id: number; nombre: string } | null;
  categorias_extra: number[];
}

export interface CategoriaPanel { id: number; nombre: string; nombre_en: string | null; slug: string; descripcion: string | null; descripcion_en: string | null; modo_vitrina: string; activa: boolean; orden: number; productos_count?: number }
export interface SedePanel { id: number; nombre: string; slug: string; direccion: string | null; ciudad: string | null; barrio: string | null; telefono: string | null; whatsapp: string | null; horario: string | null; principal: boolean; activa: boolean; orden: number }

/** Las URLs absolutas de Laravel pasan por el proxy de Next. */
export const urlArchivo = (u?: string | null) => (u ? u.replace(/^https?:\/\/[^/]+\/storage\//, "/tienda-storage/") : "");
