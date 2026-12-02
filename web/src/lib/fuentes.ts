import localFont from "next/font/local";

// Fuentes de la marca, autoalojadas (licencia OFL). next/font las precarga y evita saltos de diseño.
export const archivo = localFont({
  src: "../fuentes/archivo-latin-wdth-normal.woff2",
  variable: "--f-display",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  display: "swap",
  // Sin precarga: pesa 88 KB y competía con la imagen principal (LCP). next/font genera
  // un respaldo con métricas ajustadas, así que el cambio de fuente casi no mueve el diseño.
  preload: false,
});
export const mono = localFont({
  src: [
    { path: "../fuentes/space-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../fuentes/space-mono-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--f-mono",
  display: "swap",
});
export const gloock = localFont({ src: "../fuentes/gloock-latin-400-normal.woff2", variable: "--f-serif", display: "swap", preload: false });
export const mano = localFont({ src: "../fuentes/nothing-you-could-do-latin-400-normal.woff2", variable: "--f-mano", display: "swap", preload: false });

export const clasesFuentes = `${archivo.variable} ${mono.variable} ${gloock.variable} ${mano.variable}`;
