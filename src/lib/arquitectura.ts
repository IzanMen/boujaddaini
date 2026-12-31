/**
 * Acceso tipado a la arquitectura web (src/data/arquitectura.json), que se
 * genera desde la hoja maestra con scripts/arquitectura-a-json.py.
 *
 * Es la fuente única de URLs, titles, metas, H1, keywords y fases. Ninguna
 * página escribe a mano su title o su URL: los pide aquí por su ID.
 */
import data from '@/data/arquitectura.json';

export type Lang = 'es' | 'en' | 'fr';

export interface Section {
  n: number;
  title: string;
  kind: string;
  stage: string;
  keywords: string | null;
  format: string;
  guidance: string | null;
  ownerData: string | null;
  v1: string;
}

export interface Page {
  id: string;
  lang: Lang;
  group: string;
  type: string;
  h1: string;
  path: string | null;
  breadcrumb: string | null;
  phase: string;
  publication: string;
  indexable: boolean;
  keyword: string | null;
  title: string;
  description: string | null;
  intent: string | null;
  schema: string | null;
  alternates: Partial<Record<Lang, string | null>>;
  notes: string | null;
  sections?: Section[];
}

const pages = data.pages as Page[];
const byId = new Map(pages.map((p) => [p.id, p]));
const byPath = new Map(pages.filter((p) => p.path).map((p) => [p.path as string, p]));

/**
 * Tandas de publicación que están en la web. La versión 1 es la primera; para
 * publicar el bloque A se añade «Después de la versión 1 · bloque A», y así
 * sucesivamente. Los enlaces hacia páginas de tandas aún no publicadas se
 * muestran como texto, nunca como enlaces rotos.
 */
export const RELEASED = new Set<string>(['Versión 1']);

export function page(id: string): Page {
  const p = byId.get(id);
  if (!p) throw new Error(`La arquitectura no tiene la página ${id}`);
  return p;
}

export function pageByPath(path: string): Page | undefined {
  return byPath.get(path);
}

/** ¿Está publicada (o se publica en la tanda actual) la página? */
export function isLive(id: string): boolean {
  return RELEASED.has(page(id).publication);
}

/** URL de una página por su ID; `null` si aún no está publicada. */
export function href(id: string): string | null {
  const p = page(id);
  return isLive(id) ? p.path : null;
}

/** Alternativas hreflang publicadas de una página (incluida ella misma). */
export function liveAlternates(id: string): Partial<Record<Lang, string>> {
  const p = page(id);
  const out: Partial<Record<Lang, string>> = {};
  for (const [lang, path] of Object.entries(p.alternates) as [Lang, string | null][]) {
    if (!path) continue;
    const target = pageByPath(path);
    if (target && isLive(target.id)) out[lang] = path;
  }
  return out;
}

/** Keywords asignadas a una URL, por uso (Principal, Secundaria, Sección…). */
export function keywordsFor(path: string) {
  return data.keywords.filter((k) => k.path === path);
}

const PROJECT_TEMPLATE = '/proyectos/[obra]-[municipio]/';

/**
 * URL publicada a partir de la propia URL; `null` si su página aún no está
 * publicada. Las fichas de proyecto (/proyectos/<obra>/) dependen de la
 * plantilla de proyecto de la arquitectura.
 */
export function livePath(path: string): string | null {
  const isProject = path.startsWith('/proyectos/') && path !== '/proyectos/';
  const p = pageByPath(isProject ? PROJECT_TEMPLATE : path);
  if (!p) throw new Error(`La URL ${path} no está en la arquitectura`);
  return isLive(p.id) ? path : null;
}
