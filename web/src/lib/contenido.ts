/**
 * Contenido FIJO del diseño (no lo edita el panel): lecciones de «La montaña no miente»
 * y recetas de las bitácoras. Fuente: assets/textos/.
 */
import type { Lang } from "./catalogo";

type T = Record<Lang, string>;

export interface Leccion {
  numero: number;
  titulo: T;
  bajada: T;
  cuerpo: Record<Lang, string[]>;
  alt: T;
}

export const lecciones: Leccion[] = [
  {
    "numero": 1,
    "titulo": {
      "es": "Selección",
      "en": "Selection"
    },
    "bajada": {
      "es": "Todo empieza con una cereza roja.",
      "en": "It all starts with a red cherry."
    },
    "cuerpo": {
      "es": [
        "Todo café de especialidad empieza con una decisión: recoger solo la cereza roja.",
        "En el mismo árbol hay cerezas verdes, rojas y sobremaduras. Elegirlas a mano, pasarlas por agua para retirar las que flotan y clasificar el grano por densidad es lo que marca la diferencia mucho antes del tostador.",
        "Lo que no pasa la selección tiene nombre: pasilla. De ella hablamos en la lección 04."
      ],
      "en": [
        "Every specialty coffee starts with one decision: pick only the red cherries.",
        "Green, ripe and overripe cherries grow on the same tree. Picking by hand, floating out the bad ones and sorting beans by density is what makes the difference long before roasting.",
        "What doesn't pass has a name: pasilla. More on that in lesson 04."
      ]
    },
    "alt": {
      "es": "Portada minimalista: una cereza de café roja con su grano y el título «selección».",
      "en": "Minimalist cover: a red coffee cherry with its bean and the title “selection”."
    }
  },
  {
    "numero": 2,
    "titulo": {
      "es": "Lavado vs. natural",
      "en": "Washed vs. natural"
    },
    "bajada": {
      "es": "El mismo café puede saber muy distinto. Por el proceso.",
      "en": "The same coffee can taste very different. Processing."
    },
    "cuerpo": {
      "es": [
        "Lavado: se retira el fruto, se fermenta en tanque, se lava y se seca. El resultado es claridad, una taza limpia y brillante.",
        "Natural: el grano se seca dentro de su cereza durante semanas. El resultado es intensidad, con más cuerpo, dulzor y fruta madura.",
        "En nuestro Lote 1 tenemos el mismo Pacamara Amarillo en lavado y en natural. La mejor forma de entenderlo es probarlos lado a lado."
      ],
      "en": [
        "Washed: the fruit is removed, the beans ferment in a tank, then get washed and dried. The result is clarity: a clean, bright cup.",
        "Natural: the bean dries inside its cherry for weeks. The result is intensity: more body, sweetness and ripe fruit.",
        "Our Lot 1 has the same Pacamara Amarillo both washed and natural. The best way to get it is to taste them side by side."
      ]
    },
    "alt": {
      "es": "Portada con efecto de vidrio estriado sobre el corte de una cereza de café.",
      "en": "Cover with a fluted-glass effect over a cross-section of a coffee cherry."
    }
  },
  {
    "numero": 3,
    "titulo": {
      "es": "Defectos",
      "en": "Defects"
    },
    "bajada": {
      "es": "Los villanos de tu taza.",
      "en": "The villains in your cup."
    },
    "cuerpo": {
      "es": [
        "Para que un café sea de especialidad se revisan 350 g de café verde, grano por grano. Según la SCA no puede tener ningún defecto primario y máximo 5 secundarios.",
        "Grano negro, vinagre, broca, hongo, inmaduro, partido: cada uno deja su huella en la taza, desde lo medicinal hasta lo avinagrado.",
        "¿Y los granos que no pasan la prueba? Se llaman pasilla."
      ],
      "en": [
        "To count as specialty, 350 g of green coffee get inspected bean by bean. Per the SCA, it can't have a single primary defect and no more than 5 secondary ones.",
        "Black, sour, borer, mold, quaker, broken: each one leaves a mark in the cup, from medicinal to vinegary.",
        "And the beans that fail? They're called pasilla."
      ]
    },
    "alt": {
      "es": "Portada estilo videojuego de 8 bits con granos de café pixelados.",
      "en": "8-bit video game style cover with pixelated coffee beans."
    }
  },
  {
    "numero": 4,
    "titulo": {
      "es": "Pasilla",
      "en": "Pasilla"
    },
    "bajada": {
      "es": "El café que nadie te muestra.",
      "en": "The coffee nobody shows you."
    },
    "cuerpo": {
      "es": [
        "La Federación Nacional de Cafeteros la define como los granos con defectos: brocados, vinagres, negros, partidos, astillados. Se separan cuando el café se clasifica para exportar. Lo mejor sale del país; durante décadas, la pasilla se quedó aquí.",
        "La fórmula comercial es simple: comprar barato y tostar muy oscuro, hasta que el amargo y el humo tapen los defectos… y también el origen.",
        "No es culpa del caficultor: la pasilla aparece en toda cosecha. El problema es venderla como si fuera lo mejor de nuestra tierra. No nombramos marcas. No hace falta. Exige saber qué estás tomando."
      ],
      "en": [
        "Colombia's Coffee Growers Federation defines it as defective beans: borer-damaged, sour, black, broken, chipped. They're sorted out when coffee is graded for export. The best leaves the country; for decades, pasilla stayed home.",
        "The commercial formula is simple: buy cheap, roast very dark, until bitterness and smoke cover the defects… and the origin too.",
        "It's not the farmer's fault: pasilla shows up in every harvest. The problem is selling it as the best our land has to offer. We name no brands. We don't need to. Demand to know what you're drinking."
      ]
    },
    "alt": {
      "es": "Portada con diseño de revista en blanco y negro sobre la pasilla.",
      "en": "Black-and-white magazine-style cover about pasilla."
    }
  },
  {
    "numero": 5,
    "titulo": {
      "es": "Tostión",
      "en": "Roasting"
    },
    "bajada": {
      "es": "Ahí se decide si el origen se muestra… o se esconde.",
      "en": "Where origin is revealed… or hidden."
    },
    "cuerpo": {
      "es": [
        "Tostar es cocinar el grano con precisión. Fase 1, secado: el grano pierde humedad y pasa de verde a amarillo. Fase 2, Maillard: nacen el color, el dulzor y cientos de aromas. Fase 3, desarrollo: desde el primer crack se equilibran la acidez, el dulzor y el cuerpo.",
        "La curva de tostión es el mapa de todo eso. Y la zona comercial está más allá del segundo crack, donde todo sabe a quemado.",
        "Más oscuro no es más fuerte. Es más tostado. Por eso cada bolsa de Santo Monte lleva su fecha de tostión."
      ],
      "en": [
        "Roasting is cooking the bean with precision. Phase 1, drying: the bean loses moisture and turns from green to yellow. Phase 2, Maillard: colour, sweetness and hundreds of aromas are born. Phase 3, development: from first crack on, acidity, sweetness and body get balanced.",
        "The roast curve maps all of it. The commercial zone lies past second crack, where everything tastes burnt.",
        "Darker isn't stronger. It's just more roasted. That's why every Santo Monte bag carries its roast date."
      ]
    },
    "alt": {
      "es": "Portada futurista con un grano de café de cromo líquido naranja y violeta.",
      "en": "Futuristic cover with a liquid-chrome coffee bean in orange and violet."
    }
  },
  {
    "numero": 6,
    "titulo": {
      "es": "Comercial vs. especialidad",
      "en": "Commercial vs. specialty"
    },
    "bajada": {
      "es": "6 claves para saber qué estás tomando.",
      "en": "6 keys to know what you're drinking."
    },
    "cuerpo": {
      "es": [
        "01 Grano: con defectos o sin defectos. 02 Puntaje: 80+ puntos SCA o sin catar. 03 Origen: «café colombiano» o finca, productor, variedad, proceso y altura.",
        "04 Tostión: oscura para esconder o pensada para mostrar. 05 Frescura: fecha de vencimiento o fecha de tostión. 06 Taza: amargo que pide azúcar o dulzor natural.",
        "Antes de comprar, lee la bolsa. Si no lo dice, pregunta. Si no saben… ya sabes."
      ],
      "en": [
        "01 Bean: defective or defect-free. 02 Score: 80+ SCA points, or never cupped. 03 Origin: “Colombian coffee”, or farm, producer, variety, process and altitude.",
        "04 Roast: dark to hide, or designed to show. 05 Freshness: expiry date, or roast date. 06 Cup: bitter and begging for sugar, or naturally sweet.",
        "Before you buy, read the bag. If it doesn't say, ask. If they don't know… now you do."
      ]
    },
    "alt": {
      "es": "Portada de diseño suizo con grandes números verdes.",
      "en": "Swiss-style cover with large green numbers."
    }
  }
];

export const portadaLeccion = (n: number, lang: Lang) => `/img/lecciones/l0${n}-${lang}.webp`;

export interface Receta {
  id: string;
  titulo: T;
  bajada: T;
  cafe: T;
  datos: { valor: string; etiqueta: T }[];
  pasos: { tiempo: string; texto: T }[];
  cierre: T;
  /** Slugs de los cafés de la receta: la ficha de cada uno muestra la receta y la receta enlaza al café. */
  cafes: string[];
}

export const recetas: Receta[] = [
  {
    id: 'v60',
    cafes: ['borbon-rosado-lavado'],
    titulo: { es: 'Bitácora V60', en: 'V60 logbook' },
    bajada: {
      es: 'Mismo café. Misma molienda. Dos tazas distintas. Solo cambié en cuántas partes serví el agua: con cuatro, la taza subió de 82 a 85 puntos.',
      en: 'Same coffee. Same grind. Two different cups. I only changed how many pours I used: with four, the cup went from 82 to 85 points.',
    },
    cafe: { es: 'Borbón Rosado lavado', en: 'Washed Pink Bourbon' },
    datos: [
      { valor: '15 g', etiqueta: { es: 'Café', en: 'Coffee' } },
      { valor: '225 g', etiqueta: { es: 'Agua · 1:15', en: 'Water · 1:15' } },
      { valor: '87 °C', etiqueta: { es: 'Temperatura', en: 'Temperature' } },
      { valor: '47', etiqueta: { es: 'Clics · BN-02H', en: 'Clicks · BN-02H' } },
      { valor: '4', etiqueta: { es: 'Partes de agua', en: 'Pours' } },
      { valor: '3:20', etiqueta: { es: 'Tiempo total', en: 'Total time' } },
    ],
    pasos: [
      { tiempo: '0:00', texto: { es: 'Bloom con 50 g de agua.', en: 'Bloom with 50 g of water.' } },
      { tiempo: '0:30', texto: { es: 'Sirve hasta 150 g.', en: 'Pour up to 150 g.' } },
      { tiempo: '1:30', texto: { es: 'Sirve hasta 185 g.', en: 'Pour up to 185 g.' } },
      { tiempo: '2:10', texto: { es: 'Sirve hasta 225 g.', en: 'Pour up to 225 g.' } },
      { tiempo: '3:20', texto: { es: 'Listo. Déjalo enfriar un poco: todo sube.', en: 'Done. Let it cool a little: everything opens up.' } },
    ],
    cierre: { es: 'Guárdala para tu próxima taza.', en: 'Save it for your next cup.' },
  },
  {
    id: 'blend',
    cafes: ['pacamara-amarillo-lavado', 'borbon-rosado-lavado'],
    titulo: { es: 'Bitácora de blends', en: 'Blend logbook' },
    bajada: {
      es: 'Mezclé dos cafés en cinco proporciones. El 50/50 fue el peor: los dos cafés se pelearon en vez de sumar. Ganó el 60/40, con 87 puntos: durazno y melcocha.',
      en: 'I blended two coffees in five ratios. 50/50 was the worst: the two fought instead of adding up. 60/40 won with 87 points: peach and taffy.',
    },
    cafe: { es: '60 % Pacamara Amarillo lavado · 40 % Borbón Rosado lavado', en: '60% washed Pacamara Amarillo · 40% washed Pink Bourbon' },
    datos: [
      { valor: '12 g', etiqueta: { es: 'Pacamara', en: 'Pacamara' } },
      { valor: '8 g', etiqueta: { es: 'Borbón Rosado', en: 'Pink Bourbon' } },
      { valor: '300 g', etiqueta: { es: 'Agua · 1:15', en: 'Water · 1:15' } },
      { valor: '90 °C', etiqueta: { es: 'Temperatura', en: 'Temperature' } },
      { valor: '47', etiqueta: { es: 'Clics', en: 'Clicks' } },
      { valor: '3:00', etiqueta: { es: 'Tiempo total', en: 'Total time' } },
    ],
    pasos: [
      { tiempo: '0:00', texto: { es: 'Bloom con 60 g hasta 0:35.', en: 'Bloom with 60 g until 0:35.' } },
      { tiempo: '0:35', texto: { es: 'Sirve hasta 150 g antes de 1:20.', en: 'Pour up to 150 g by 1:20.' } },
      { tiempo: '1:20', texto: { es: 'Sirve hasta 250 g antes de 2:10.', en: 'Pour up to 250 g by 2:10.' } },
      { tiempo: '2:10', texto: { es: 'Completa 300 g.', en: 'Finish at 300 g.' } },
      { tiempo: '3:00', texto: { es: 'Listo. Mejora mucho al enfriarse.', en: 'Done. It gets much better as it cools.' } },
    ],
    cierre: { es: '¿Qué proporción probarías tú?', en: 'Which ratio would you try?' },
  },
];

/** Brújula de extracción: qué mover si la taza no te convence. */
export const brujula: { sintoma: T; ajuste: T }[] = [
  { sintoma: { es: 'Agria', en: 'Sour' }, ajuste: { es: 'Muele más fino', en: 'Grind finer' } },
  { sintoma: { es: 'Amarga', en: 'Bitter' }, ajuste: { es: 'Muele más grueso', en: 'Grind coarser' } },
  { sintoma: { es: 'Pesada', en: 'Heavy' }, ajuste: { es: 'Más agua', en: 'More water' } },
  { sintoma: { es: 'Aguada', en: 'Watery' }, ajuste: { es: 'Más café', en: 'More coffee' } },
];

/** Recetas de bitácora que usan este café (para mostrarlas en su ficha). */
export const recetasDe = (slug: string) => recetas.filter((r) => r.cafes.includes(slug));
