// @ts-check
/**
 * Sitemaps por idioma (sitemap-es.xml, sitemap-en.xml, sitemap-fr.xml) y un
 * índice (sitemap-index.xml), como pide el estudio SEO.
 *
 * Se generan al terminar el build a partir de las páginas que de verdad se han
 * construido, cruzadas con la arquitectura (src/data/arquitectura.json):
 * - solo entran las páginas indexables (fuera agradecimiento, legales y 404);
 * - cada URL lleva sus alternativas hreflang, pero solo hacia versiones que
 *   también estén publicadas (una página sin traducción no apunta a ninguna);
 * - nunca entra una URL que no exista en el build.
 */
import { readFile, writeFile } from 'node:fs/promises';

/** @returns {import('astro').AstroIntegration} */
export default function sitemap() {
  /** @type {URL | undefined} */
  let site;
  return {
    name: 'elboujaddaini:sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site ? new URL(config.site) : undefined;
      },
      'astro:build:done': async ({ dir, pages, logger }) => {
        if (!site) throw new Error('Falta `site` en astro.config.mjs');
        /** @type {{ pages: any[] }} */
        const arch = JSON.parse(await readFile(new URL('../src/data/arquitectura.json', import.meta.url), 'utf8'));
        /** @type {Map<string, any>} */
        const byPath = new Map(arch.pages.filter((p) => p.path).map((p) => [p.path, p]));
        const built = new Set(pages.map((p) => '/' + p.pathname.replace(/^\/+/, '')).map((p) => (p.endsWith('/') ? p : p + '/')));
        const abs = (/** @type {string} */ path) => new URL(path, site).href;
        const lastmod = new Date().toISOString();

        /** @type {Record<string, string[]>} */
        const entries = {};
        for (const path of [...built].sort()) {
          const page = byPath.get(path);
          if (!page || !page.indexable) continue;
          const alternates = Object.entries(page.alternates ?? {}).filter(([, alt]) => alt && built.has(alt));
          const links = alternates.length > 1
            ? [
                ...alternates.map(([lang, alt]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${abs(alt)}"/>`),
                `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(page.alternates.es ?? path)}"/>`,
              ]
            : [];
          (entries[page.lang] ??= []).push(
            ['  <url>', `    <loc>${abs(path)}</loc>`, `    <lastmod>${lastmod}</lastmod>`, ...links, '  </url>'].join('\n'),
          );
        }

        const files = [];
        for (const [lang, urls] of Object.entries(entries)) {
          const name = `sitemap-${lang}.xml`;
          const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
          await writeFile(new URL(name, dir), xml);
          files.push(name);
          logger.info(`${name}: ${urls.length} URL`);
        }
        const index = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files
          .map((f) => `  <sitemap>\n    <loc>${abs('/' + f)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`)
          .join('\n')}\n</sitemapindex>\n`;
        await writeFile(new URL('sitemap-index.xml', dir), index);
      },
    },
  };
}
