#!/usr/bin/env node
/**
 * Comprobaciones sobre el HTML ya construido (dist/). Se ejecuta al final de
 * `npm run build` y con `npm run validate`.
 *
 * Errores (el build falla):
 *  - HTML no válido o con fallos de accesibilidad (html-validate).
 *  - Title, meta description o H1 distintos de los de la arquitectura.
 *  - Más o menos de un H1, canonical ausente o mal formado en páginas indexables.
 *  - JSON-LD que no se puede leer, con @id repetidos o referencias rotas.
 *  - Enlaces internos a páginas que no existen y que no son de la versión 1,
 *    o anclas (#) que no existen en su página.
 *  - <script> en línea (la CSP solo admite scripts externos y JSON-LD).
 *  - Animaciones ligadas al scroll escritas con el shorthand `animation`
 *    (el minificador las convierte en una declaración que Chrome descarta).
 *  - Sitemap y páginas indexables que no coinciden.
 *
 * Avisos (solo informan):
 *  - Enlaces a páginas de la versión 1 que todavía no se han construido.
 *  - Fotos de banco en uso, provisionales hasta la sesión de fotos.
 *  - Peso de HTML y JavaScript por encima del presupuesto.
 */
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HtmlValidate, StaticConfigLoader, formatterFactory } from 'html-validate';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://elboujaddaini.com';
const BUDGET = { htmlGzip: 60 * 1024, jsGzip: 40 * 1024 };

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

if (!existsSync(dist)) {
  console.error('No existe dist/: ejecuta antes `astro build`.');
  process.exit(1);
}

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

const files = await walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const rel = (f) => path.relative(dist, f);
/** Ruta pública de un HTML de dist: index.html → /, gracias/index.html → /gracias/ */
const urlPath = (f) => {
  const r = rel(f).split(path.sep).join('/');
  if (r === 'index.html') return '/';
  if (r.endsWith('/index.html')) return '/' + r.slice(0, -'index.html'.length);
  return '/' + r;
};

const arquitectura = JSON.parse(await readFile(path.join(root, 'src/data/arquitectura.json'), 'utf8'));
const pathMap = new Map(arquitectura.pages.filter((p) => p.path).map((p) => [p.path, p]));
// Las fichas de proyecto (/proyectos/<obra>-<municipio>/) son una plantilla de
// la arquitectura, igual que en src/lib/arquitectura.ts (livePath)
const byPath = {
  get: (u) => pathMap.get(u) ?? (u.startsWith('/proyectos/') && u !== '/proyectos/' ? pathMap.get('/proyectos/[obra]-[municipio]/') : undefined),
};

const decode = (s) =>
  s
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/[\s ]+/g, ' ').trim();
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/* ------------------------------------------------------------------ HTML */

// Reglas recomendadas + accesibilidad. Única excepción: role="list" en las
// listas sin viñetas no sobra; sin él, Safari/VoiceOver deja de anunciarlas
// como listas.
const hv = new HtmlValidate(
  new StaticConfigLoader({
    extends: ['html-validate:recommended', 'html-validate:a11y'],
    rules: { 'no-redundant-role': 'off' },
  }),
);
const stylish = formatterFactory('stylish');
for (const f of htmlFiles) {
  const report = await hv.validateFile(f);
  if (!report.valid) err(rel(f), 'html-validate\n' + stylish(report.results));
}

/* ------------------------------------------------- SEO, JSON-LD, enlaces */

const pages = new Map(); // ruta → { file, html, ids:Set }
for (const f of htmlFiles) {
  const html = await readFile(f, 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  pages.set(urlPath(f), { file: rel(f), html, ids });
}

const pendingLinks = new Map(); // ruta pendiente → páginas que la enlazan
const indexables = new Set();

for (const [url, { file, html, ids }] of pages) {
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
  const indexable = !/noindex/.test(robots);
  const is404 = file === '404.html';
  const arq = byPath.get(url) ?? (is404 ? arquitectura.pages.find((p) => p.id === 'ES-54') : undefined);

  if (!/<html lang="(es|en|fr)"/.test(html)) err(file, 'falta <html lang> (es, en o fr)');

  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const h1s = [...html.matchAll(/<h1[\s>][\s\S]*?<\/h1>/g)].map((m) => text(m[0]));

  if (h1s.length !== 1) err(file, `tiene ${h1s.length} H1 (debe tener uno)`);
  if (!title) err(file, 'sin <title>');

  if (arq) {
    if (arq.title && title !== arq.title) err(file, `title distinto de la arquitectura:\n    web: «${title}»\n    arq: «${arq.title}»`);
    if (arq.description && description !== arq.description) err(file, `meta description distinta de la arquitectura:\n    web: «${description}»\n    arq: «${arq.description}»`);
    if (arq.h1 && h1s[0] && h1s[0] !== arq.h1) err(file, `H1 distinto de la arquitectura:\n    web: «${h1s[0]}»\n    arq: «${arq.h1}»`);
    if (arq.indexable !== indexable && !process.env.PUBLIC_NOINDEX) err(file, `robots «${robots}» no coincide con la arquitectura (indexable: ${arq.indexable})`);
  } else if (!is404) {
    err(file, 'la página no está en la arquitectura (src/data/arquitectura.json)');
  }

  if (indexable) {
    indexables.add(url);
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (canonical !== SITE + url) err(file, `canonical «${canonical}» (se esperaba ${SITE + url})`);
    if (title.length > 65) warn(file, `title de ${title.length} caracteres: Google puede cortarlo`);
    if (!description) err(file, 'página indexable sin meta description');
    else if (description.length > 160) warn(file, `meta description de ${description.length} caracteres`);
  } else if (/<link rel="canonical"/.test(html)) {
    err(file, 'página noindex con canonical (contradicción)');
  }

  // JSON-LD
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const [, raw] of blocks) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      err(file, `JSON-LD ilegible: ${e.message}`);
      continue;
    }
    if (data['@context'] !== 'https://schema.org') err(file, 'JSON-LD sin @context https://schema.org');
    const nodes = data['@graph'] ?? [data];
    const defined = new Map();
    for (const n of nodes) {
      if (!n['@id']) continue;
      if (defined.has(n['@id'])) err(file, `JSON-LD: @id repetido ${n['@id']}`);
      defined.set(n['@id'], n);
    }
    const refs = [];
    const collect = (v) => {
      if (Array.isArray(v)) v.forEach(collect);
      else if (v && typeof v === 'object') {
        if (Object.keys(v).length === 1 && v['@id']) refs.push(v['@id']);
        else Object.values(v).forEach(collect);
      }
    };
    nodes.forEach((n) => Object.entries(n).forEach(([k, v]) => k !== '@id' && collect(v)));
    for (const r of refs) if (!defined.has(r)) err(file, `JSON-LD: referencia a ${r}, que no está en el grafo`);
    if (/AggregateRating|"Review"/.test(raw)) err(file, 'JSON-LD con valoraciones: solo con reseñas reales y visibles en la página');
  }

  // Scripts en línea (bloqueados por la CSP)
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1];
    if (/type="application\/ld\+json"/.test(attrs)) continue;
    if (!/\ssrc="/.test(attrs) && m[2].trim()) err(file, 'script en línea: la CSP lo bloquearía (muévelo a src/scripts/)');
  }

  // Enlaces internos y anclas
  for (const m of html.matchAll(/<a\b[^>]*>/g)) {
    const href = attr(m[0], 'href');
    if (!href || /^(https?:|mailto:|tel:|\/\/)/.test(href)) continue;
    const [pathPart, hash] = href.split('#');
    if (!pathPart) {
      if (hash && !ids.has(hash)) err(file, `ancla #${hash} sin destino en la página`);
      continue;
    }
    if (!pathPart.startsWith('/')) {
      err(file, `enlace relativo «${href}»: usa rutas absolutas`);
      continue;
    }
    const target = pathPart.replace(/\?.*$/, '');
    if (pages.has(target)) {
      if (hash && !pages.get(target).ids.has(hash)) err(file, `ancla ${href} sin destino`);
      continue;
    }
    if (existsSync(path.join(dist, target))) continue; // archivo estático
    const page = byPath.get(target);
    if (page?.publication === 'Versión 1') {
      if (!pendingLinks.has(target)) pendingLinks.set(target, new Set());
      pendingLinks.get(target).add(file);
    } else {
      err(file, `enlace a ${target}, que ni existe ni es de la versión 1`);
    }
  }
}

/* ------------------------------------------------------------ Sitemap */

const sitemapUrls = new Set();
for (const f of files.filter((f) => /sitemap-(es|en|fr)\.xml$/.test(f))) {
  const xml = await readFile(f, 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(m[1].replace(SITE, ''));
}
if (!process.env.PUBLIC_NOINDEX) {
  for (const u of indexables) if (!sitemapUrls.has(u)) err('sitemap', `falta ${u}`);
  for (const u of sitemapUrls) if (!indexables.has(u)) err('sitemap', `incluye ${u}, que no es una página indexable construida`);
}
const robotsTxt = existsSync(path.join(dist, 'robots.txt')) ? await readFile(path.join(dist, 'robots.txt'), 'utf8') : '';
if (!robotsTxt.includes(`Sitemap: ${SITE}/sitemap-index.xml`)) err('robots.txt', 'sin la línea Sitemap');

/* ------------------------------------------------------------------ CSS */

const cssSources = [
  ...[...pages.values()].map((p) => ({ file: p.file, css: [...p.html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n') })),
  ...(await Promise.all(files.filter((f) => f.endsWith('.css')).map(async (f) => ({ file: rel(f), css: await readFile(f, 'utf8') })))),
];
for (const { file, css } of cssSources) {
  for (const m of css.matchAll(/animation:([^;}]*)/g)) {
    if (/view\(|scroll\(|(^|\s)--[\w-]+/.test(m[1])) {
      err(file, `animation: «${m[1].trim()}» — una animación ligada al scroll debe ir con longhands (animation-name, animation-timeline…)`);
    }
  }
}

/* --------------------------------------------------- Peso y fotos de banco */

const sizes = [];
for (const [url, { file, html }] of pages) {
  const gz = gzipSync(html).length;
  sizes.push(`${url.padEnd(12)} ${(html.length / 1024).toFixed(1).padStart(6)} KB · ${(gz / 1024).toFixed(1).padStart(5)} KB gzip`);
  if (gz > BUDGET.htmlGzip) warn(file, `HTML de ${(gz / 1024).toFixed(1)} KB gzip (presupuesto ${BUDGET.htmlGzip / 1024} KB)`);
}
const js = files.filter((f) => f.endsWith('.js'));
let jsGz = 0;
for (const f of js) jsGz += gzipSync(await readFile(f)).length;
if (jsGz > BUDGET.jsGzip) warn('JavaScript', `${(jsGz / 1024).toFixed(1)} KB gzip en total (presupuesto ${BUDGET.jsGzip / 1024} KB)`);

const registro = JSON.parse(await readFile(path.join(root, 'src/assets/images/banco-registro.json'), 'utf8'));
const allHtml = [...pages.values()].map((p) => p.html).join('\n');
const enUso = registro.filter((r) => allHtml.includes(`/_astro/${r.file.replace(/\.[a-z]+$/, '')}.`));
for (const r of enUso.filter((r) => r.antesDePublicar)) warn('foto de banco', `${r.file}: ${r.antesDePublicar}`);

/* ----------------------------------------------------------- Informe */

const pending = [...pendingLinks].map(([u, from]) => `${u} (desde ${[...from].join(', ')})`);
console.log(`\nComprobación de dist/ · ${htmlFiles.length} páginas`);
console.log(sizes.map((s) => '  ' + s).join('\n'));
console.log(`  JavaScript   ${js.length} archivos · ${(jsGz / 1024).toFixed(1)} KB gzip`);
console.log(`  Fotos de banco en uso: ${enUso.length} de ${registro.length} (provisionales hasta la sesión de fotos; ver IMAGE_SOURCES.md)`);
if (pending.length) {
  console.log(`\n  Enlaces a páginas de la versión 1 aún sin construir (${pending.length}):`);
  console.log(pending.map((p) => '    · ' + p).join('\n'));
}
if (warnings.length) console.log('\nAvisos:\n' + warnings.map((w) => '  ! ' + w).join('\n'));
if (errors.length) {
  console.error('\nErrores:\n' + errors.map((e) => '  ✗ ' + e).join('\n'));
  console.error(`\n${errors.length} error(es). El build no es válido.`);
  process.exit(1);
}
console.log('\n✓ Todo correcto.');
