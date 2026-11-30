/**
 * Prepara las imágenes FIJAS del diseño (no las del catálogo, que optimiza Laravel).
 * Lee de ../assets y escribe WebP en public/img con dos anchos: 800 y 1600.
 * Al recodificar se eliminan los metadatos (EXIF/C2PA).
 * Uso: node scripts/optimizar-estaticos.mjs  (solo si cambian las fotos de origen)
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const A = '../assets';
const fotos = {
  'catando-montana': 'fotos/ambiente/catando-frente-a-la-montana-2400.jpg',
  'atardecer': 'fotos/editadas/atardecer-graduada.jpg',
  'granos': 'fotos/editadas/granos-graduada.jpg',
  'manos': 'fotos/editadas/manos-graduada.jpg',
  'molino': 'fotos/proceso/molino-y-granos-2400.jpg',
  'v60-servido': 'fotos/proceso/v60-servido-2400.jpg',
  'v60-preparando': 'fotos/proceso/v60-preparando-2400.jpg',
  'sticker': 'fotos/proceso/manos-pegando-sticker-2400.jpg',
  'granos-tostados': 'fotos/proceso/granos-tostados-01-2400.jpg',
};
const lecciones = {
  es: ['l01-seleccion-minimalismo/sm_l01_es_01', 'l02-procesos-glassmorphism/sm_l02_es_01', 'l03-defectos-pixelart/sm_l03_es_01', 'l04-pasilla-editorial/sm_l04_es_01', 'l05-tostion-futurista/sm_l05_es_01', 'l06-comercial-vs-especialidad-swiss/sm_l06_es_01'],
  en: ['l01-selection-minimalism/sm_l01_en_01', 'l02-processing-glassmorphism/sm_l02_en_01', 'l03-defects-pixelart/sm_l03_en_01', 'l04-pasilla-editorial/sm_l04_en_01', 'l05-roasting-futuristic/sm_l05_en_01', 'l06-commercial-vs-specialty-swiss/sm_l06_en_01'],
};

mkdirSync('public/img/lecciones', { recursive: true });
for (const [nombre, ruta] of Object.entries(fotos)) {
  for (const ancho of [800, 1600]) {
    await sharp(`${A}/${ruta}`).resize({ width: ancho, withoutEnlargement: true }).webp({ quality: 74 }).toFile(`public/img/${nombre}-${ancho}.webp`);
  }
}
for (const [lang, lista] of Object.entries(lecciones)) {
  for (const [i, ruta] of lista.entries()) {
    await sharp(`${A}/piezas/contenido-octubre/${lang}/la-montana-no-miente/${ruta}.webp`).resize({ width: 720 }).webp({ quality: 78 }).toFile(`public/img/lecciones/l0${i + 1}-${lang}.webp`);
  }
}
// Imagen para compartir en redes (1200×630) y apple-icon de 180 px (sin esquinas: iOS las redondea).
await sharp(`${A}/og/og-image-1200x630.jpg`).jpeg({ quality: 84, progressive: true }).toFile('public/og.jpg');
await sharp(`${A}/favicon/apple-touch-icon.png`).resize(180, 180).png().toFile('src/app/apple-icon.png');
console.log('Listo');
