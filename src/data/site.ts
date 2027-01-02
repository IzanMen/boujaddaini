/**
 * Datos de la empresa. Es la «ficha maestra» de nombre, dirección, teléfono y
 * horario del estudio SEO: la web, la ficha de Google y los directorios tienen
 * que decir exactamente lo mismo.
 *
 * Lo que la empresa aún no ha confirmado vale `null` y no se publica en ningún
 * sitio (ni en la web ni en los datos estructurados) hasta que se rellene.
 */
export const site = {
  name: 'Obras El Boujaddaini',
  shortName: 'El Boujaddaini',
  /** Variantes de marca para los datos estructurados (alternateName). */
  alternateNames: ['El Boujaddaini', 'Elboujaddaini', 'Obras El Boujaddaini S.L.'],
  /** Razón social y CIF que facturan hoy. PENDIENTE de confirmar por la empresa. */
  legalName: null as string | null,
  taxId: null as string | null,

  url: 'https://elboujaddaini.com/',
  locale: 'es_ES',
  founder: { name: 'Mohamed El Boujaddaini', jobTitle: 'Fundador y jefe de obra' },
  foundingDate: '2019-08-27',

  // Espacios de no separación: el número nunca se parte entre dos líneas
  phone: { display: '696\u00a024\u00a025\u00a076', e164: '+34696242576' },
  whatsapp: {
    number: '34696242576',
    /** Primer mensaje de WhatsApp, en el idioma de la página. */
    message: {
      es: 'Hola, os escribo desde la web. Quería pedir presupuesto para una obra.',
      en: 'Hello, I am writing from your website. I would like a quote for some building work.',
      fr: 'Bonjour, je vous écris depuis votre site. Je souhaiterais un devis pour des travaux.',
    },
  },
  email: 'elboujaddaini3@gmail.com',

  address: {
    street: "Av. d'es Castell, 12",
    postalCode: '07720',
    locality: 'Es Castell',
    region: 'Illes Balears',
    island: 'Menorca',
    country: 'ES',
  },
  geo: { lat: 39.879688, lon: 4.2891148 },
  map: 'https://maps.google.com/?cid=7659396297538236751',

  /** Lunes a viernes, de 7:30 a 15:30 (zona horaria de Menorca). */
  hours: { days: [1, 2, 3, 4, 5], opens: '07:30', closes: '15:30', timeZone: 'Europe/Madrid' },
  languages: [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
  ],

  social: {
    instagram: 'https://www.instagram.com/obras.elboujaddaini.s.l/',
    facebook: 'https://www.facebook.com/ObrasElBoujaddaini/',
    google: 'https://maps.google.com/?cid=7659396297538236751',
  },

  /** Color de la barra del navegador en móvil (tinta). */
  themeColor: '#0b1f2a',
} as const;

export const whatsappHref = (lang: keyof typeof site.whatsapp.message = 'es') =>
  `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(site.whatsapp.message[lang])}`;

export const telHref = `tel:${site.phone.e164}`;
export const mailHref = `mailto:${site.email}`;
