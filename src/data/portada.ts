/**
 * Contenido de la portada. Todo lo que afirma sale de la empresa (su web y su
 * ficha) o del estudio SEO, con su fuente; nada de años, cifras de obras ni
 * garantías que la empresa no haya confirmado.
 */
import olivar from '@/assets/images/banco/olivar-pared-seca.jpg';
import mares from '@/assets/images/banco/sillares-mares.jpg';
import ciutadella from '@/assets/images/banco/calle-ciutadella-persianas.jpg';
import loftAntes from '@/assets/images/obras/salon-altillo-madera-antes-reforma-loft.webp';
import loftDespues from '@/assets/images/obras/salon-reformado-altillo-blanco-escalera-loft.webp';
import forroDurante from '@/assets/images/obras/forro-piedra-natural-pared-exterior-menorca.webp';
import forroTerminado from '@/assets/images/obras/fachada-piedra-natural-tradicional-menorca.webp';
import muroCurvo from '@/assets/images/obras/muro-curvo-entrada-piedra-seca-menorca.webp';

/** 2 · Para quién trabajamos */
export const perfiles = [
  {
    title: 'Vives en Menorca',
    text: 'Reformas de casas y pisos, obra nueva y reparaciones, con visita en tu casa y un presupuesto claro antes de empezar.',
    path: null,
    icon: 'house',
  },
  {
    title: 'Tu segunda residencia',
    text: 'Llevamos la obra mientras no estás y te contamos cada fase. Te atendemos en español, inglés y francés.',
    path: '/propietarios-segunda-residencia/',
    icon: 'key',
  },
  {
    title: 'Comunidades de propietarios',
    text: 'Fachadas, cubiertas e impermeabilización de edificios, con un presupuesto que se puede llevar a la junta.',
    path: '/comunidades-de-propietarios/',
    icon: 'building',
  },
  {
    title: 'Hoteles y alquiler turístico',
    text: 'Obras fuera de temporada, planificadas para que la casa o el hotel estén listos antes del verano.',
    path: '/hoteles-y-alquiler-turistico/',
    icon: 'sun',
  },
  {
    title: 'Arquitectos e inmobiliarias',
    text: 'Ejecutamos proyectos de arquitectura y presupuestamos la obra de las casas que tus clientes quieren comprar.',
    path: '/arquitectos-e-inmobiliarias/',
    icon: 'square',
  },
] as const;

/** 3 · Oficios tradicionales de Menorca */
export const oficios = [
  {
    label: 'Paret seca',
    title: 'Pared seca y forros de piedra',
    text: 'Levantamos muros nuevos y reparamos los caídos piedra sobre piedra, sin mortero, como se han hecho siempre en la isla.',
    path: '/pared-seca-menorca/',
    image: olivar,
    alt: 'Olivar con paredes de piedra seca a ambos lados de un camino',
  },
  {
    label: 'Marès',
    title: 'Restauración de marés',
    text: 'El marés es una piedra blanda y porosa, muy sensible a la humedad. Se repara con cal y con morteros que lo dejan respirar.',
    path: '/restauracion-mares-menorca/',
    image: mares,
    alt: 'Muro de sillares de piedra arenisca de color miel, parecida al marés',
  },
  {
    label: 'Casas antiguas',
    title: 'Rehabilitación de casas antiguas',
    text: 'Casas de payés, casas entre medianeras y llocs: estructura, cubiertas, humedades e instalaciones con materiales compatibles.',
    path: '/rehabilitacion-casas-antiguas-menorca/',
    image: ciutadella,
    alt: 'Calle del centro histórico de Ciutadella con fachadas encaladas y persianas verdes',
  },
] as const;

/** 4 · Proyectos recientes (obras reales de la empresa) */
export const proyectos = [
  {
    title: 'Reforma integral de un loft en Maó',
    place: 'Maó',
    kind: 'Reforma integral',
    facts: [
      ['Superficie', '70 m²'],
      ['Duración', '2 meses y 9 días'],
    ],
    text: 'Las vigas estructurales estaban muy deterioradas y el suelo acumulaba capas de azulejo colocadas sobre madera. Tratamos todas las vigas, retiramos el suelo hasta la base, la saneamos y dejamos una superficie estable.',
    path: '/proyectos/reforma-integral-loft-mao/',
    before: { image: loftAntes, alt: 'Salón del loft antes de la reforma, con el altillo y la escalera de madera oscura' },
    after: { image: loftDespues, alt: 'El mismo salón después de la reforma, con el altillo, las vigas y la escalera en blanco' },
  },
  {
    title: 'Forro de piedra natural en una fachada',
    place: null,
    kind: 'Forro de piedra',
    facts: [],
    text: 'Un pilar de la fachada revestido con piedra natural, junto a la persiana verde de la casa.',
    path: '/pared-seca-menorca/',
    before: { image: forroDurante, alt: 'Pilar de la fachada durante la obra, con el forro de piedra a medio terminar' },
    after: { image: forroTerminado, alt: 'Pilar de la fachada terminado, revestido de piedra natural junto a una persiana verde' },
  },
] as const;

export const proyectoPiedra = {
  title: 'Pared seca curva en la entrada de una casa',
  kind: 'Pared seca',
  image: muroCurvo,
  alt: 'Muro curvo de piedra seca en la entrada de una vivienda, con un pilar encalado',
  path: '/pared-seca-menorca/',
} as const;

/** 5 · Cómo trabajamos (el proceso que la empresa describe en su web) */
export const proceso = [
  { title: 'Nos cuentas tu idea', text: 'Por teléfono, por WhatsApp o con el formulario. Te escuchamos para entender qué obra necesitas.' },
  { title: 'Visitamos la obra', text: 'Vamos a la casa para ver el espacio, tomar medidas y hablar de los detalles en persona.' },
  { title: 'Plan y presupuesto', text: 'Te preparamos un plan de obra y un presupuesto detallado y sin compromiso.' },
  { title: 'Empezamos la obra', text: 'Aceptada la propuesta, coordinamos todos los oficios y te contamos en qué fase está tu obra.' },
] as const;

/** 7 · Trabajamos en toda Menorca */
export const municipios = [
  'Maó',
  'Es Castell',
  'Sant Lluís',
  'Alaior',
  'Es Mercadal',
  'Es Migjorn Gran',
  'Ferreries',
  'Ciutadella',
] as const;

/** 10 · Preguntas frecuentes */
export const preguntas = [
  {
    q: '¿Hacéis reformas en toda Menorca?',
    a: 'Sí. Tenemos la oficina en Es Castell y trabajamos en los ocho municipios de la isla: Maó, Es Castell, Sant Lluís, Alaior, Es Mercadal, Es Migjorn Gran, Ferreries y Ciutadella.',
  },
  {
    q: '¿Cuánto cuesta una reforma en Menorca?',
    a: 'Depende del estado de la vivienda, de los metros y de las calidades que elijas. Después de visitar la obra te damos un presupuesto detallado y sin compromiso, para que sepas qué incluye antes de decidir.',
  },
  {
    q: '¿Os encargáis de la licencia de obra?',
    a: 'Sí. Te decimos si tu obra necesita licencia o basta con una comunicación previa, y nos ocupamos de los trámites con el ayuntamiento y, cuando hace falta, con el arquitecto.',
  },
  {
    q: '¿Se pueden hacer obras en verano en Menorca?',
    a: 'Depende del municipio. En Ciutadella, Alaior y Es Mercadal no se puede usar maquinaria pesada en julio y agosto, salvo en zonas industriales o rurales, y otros municipios limitan las horas de los trabajos ruidosos. Las obras grandes conviene hacerlas de octubre a mayo.',
  },
  {
    q: '¿Podéis llevar la obra si no vivo en Menorca?',
    a: 'Sí. Visitamos la casa, te enviamos el presupuesto y te contamos cada fase de la obra mientras no estás. Te atendemos en español, inglés y francés.',
  },
  {
    q: '¿Qué horario tenéis?',
    a: 'De lunes a viernes, de 7:30 a 15:30. Fuera de ese horario puedes escribirnos por WhatsApp o enviarnos el formulario, y te llamamos en horario de oficina.',
  },
] as const;

/**
 * 6 · Opiniones de clientes. Solo reseñas reales de Google, copiadas tal cual
 * y con permiso. Mientras esté vacío, la sección enlaza a la ficha de Google.
 */
/**
 * 6 · Opiniones: copiadas tal cual de la ficha de Google (5 estrellas todas;
 * las otras valoraciones de la ficha no tienen texto). Nombre e inicial del
 * apellido. Al añadir una nueva, copiarla sin retocar.
 */
export const opiniones: { text: string; author: string; work?: string; stars: number }[] = [
  { text: "Conocí a Obras El Boujaddaini S.L. en 2023 durante la reforma del sótano de mi chalet, y desde entonces cada año encomiendo a su empresa varios trabajos de mantenimiento de la casa. La experiencia ha sido y sigue siendo excelente: profesionalidad, disponibilidad fuera de lo común, escucha de las necesidades del cliente, respeto de los plazos y deseo de mejora técnica. Recomiendo encarecidamente OBRAS EL BOUJADDAINI S.L.", author: "Luisa R.", work: "Reforma de un sótano y mantenimiento", stars: 5 },
  { text: "Muy buena experiencia con Obras El Boujaddaini, le he encargado varias obras, un porche, un baño, una pared seca, y todas las ha hecho muy bien y muy rápido, siempre está dispuesto a ayudarte si tienes una emergencia, la recomendaría sin dudar.", author: "Alfonso Z.", work: "Porche, baño y pared seca", stars: 5 },
  { text: "Quiero destacar el excelente trabajo realizado por Obras El Boujaddaini, S.L. La obra ha quedado muy bien, cuidando cada detalle y cumpliendo con lo acordado. Es una persona muy entregada a su trabajo, siempre disponible y dispuesta a ayudar en todo momento. Transmite mucha confianza y da tranquilidad durante todo el proceso, algo fundamental en una obra. Sin duda, lo recomendaría a cualquiera que busque profesionalidad y compromiso.", author: "Álvaro D.", stars: 5 },
  { text: "He quedado muy satisfecho con el trabajo de OBRAS EL BOUJADDAINI. Desde el primer contacto demostraron seriedad, profesionalidad y un trato cercano. Me asesoraron en todo momento y cumplieron con los plazos acordados, algo que hoy en día se valora muchísimo. Los acabados fueron de gran calidad y el equipo estuvo siempre atento a los detalles. Se nota que tienen experiencia y que se preocupan por hacer bien su trabajo. Sin duda los recomiendo a cualquiera que busque una empresa responsable y comprometida para su obra o reforma. Volvería a contar con ellos sin pensarlo.", author: "Verónica B.", stars: 5 },
  { text: "Obras El Boujaddaini SL está dirigido por una persona comprometida y confiable que cuida de su equipo y de sus clientes.", author: "Terapia Transformacional", stars: 5 },
];
