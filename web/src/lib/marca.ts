/** Datos fijos de la marca. Nunca escribas el nombre o el WhatsApp a mano en otro lado. */
export const MARCA = {
  nombre: "Santo Monte",
  instagram: "santomontecoffee",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "573028411167",
  sitioUrl: (process.env.NEXT_PUBLIC_SITIO_URL ?? "https://santomontecoffee.online").replace(/\/$/, ""),
  finca: "Finca Anaya",
  productor: "Anaya",
  municipio: "Pitalito",
  departamento: "Huila",
  pais: "Colombia",
  altitud: 1650,
  lote: "01",
} as const;

export const waLink = (texto: string) => `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(texto)}`;
export const instagramUrl = `https://www.instagram.com/${MARCA.instagram}/`;
