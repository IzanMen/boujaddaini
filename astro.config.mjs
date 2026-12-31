// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from './integrations/sitemap.mjs';

/**
 * Dominio canónico de producción (https y sin www, como fija el estudio SEO).
 * Toda URL absoluta (canonical, hreflang, Open Graph, JSON-LD, sitemap y
 * robots.txt) sale de aquí. Si cambia, solo se cambia en esta línea.
 */
const SITE_URL = 'https://elboujaddaini.com';

export default defineConfig({
  site: SITE_URL,

  // Una sola forma por URL: siempre con barra final y en carpeta/index.html.
  // Es el formato de todas las URLs de la arquitectura (/reformas-integrales-menorca/).
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // El CSS de cada página va dentro del HTML: ninguna petición bloquea el
    // primer pintado.
    inlineStylesheets: 'always',
  },
  compressHTML: true,

  // Precarga las páginas internas al pasar el ratón o al tocar el enlace.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },

  // Español sin prefijo; inglés y francés en /en/ y /fr/ cuando se publiquen.
  i18n: {
    locales: ['es', 'en', 'fr'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },

  image: {
    layout: 'constrained',
    responsiveStyles: false,
    breakpoints: [360, 480, 640, 768, 960, 1200, 1440, 1920, 2400],
  },

  // Tipografías autoalojadas, instanciadas y reducidas a los caracteres de
  // español, catalán, inglés y francés (scripts/README). Astro calcula una
  // fuente de reserva con las mismas métricas para que el texto no salte al
  // cargar.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Fraunces',
      cssVariable: '--font-fraunces',
      fallbacks: ['Georgia', 'Times New Roman', 'serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/fraunces-normal.woff2'], weight: '300 520', style: 'normal', display: 'swap' },
          // La cursiva solo se usa en titulares, en peso 300: instancia fija en
          // ese peso y óptico de 24 a 144 (41 KB en vez de 66 KB)
          { src: ['./src/assets/fonts/fraunces-italic.woff2'], weight: '300', style: 'italic', display: 'swap' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'DM Mono',
      cssVariable: '--font-dm-mono',
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/dm-mono-400.woff2'], weight: '400', style: 'normal', display: 'swap' },
          { src: ['./src/assets/fonts/dm-mono-500.woff2'], weight: '500', style: 'normal', display: 'swap' },
        ],
      },
    },
  ],

  integrations: [sitemap()],
});
