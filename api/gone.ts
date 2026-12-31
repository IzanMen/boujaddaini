/**
 * 410 Gone para las URLs de la demo del tema de la web actual (entradas en
 * inglés con texto de relleno y sus categorías). Un 410 le dice a Google que
 * no van a volver y las retira antes que un 404.
 */
export function GET(): Response {
  return new Response(
    '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Esta página ya no existe · Obras El Boujaddaini</title><body style="font:18px/1.5 Georgia,serif;max-width:36rem;margin:12vh auto;padding:0 1.5rem;color:#101913;background:#f3eee5"><h1 style="font-weight:400">Esta página ya no existe</h1><p>Era un contenido de muestra de la web anterior y se ha retirado.</p><p><a href="/">Ir al inicio de Obras El Boujaddaini</a></p></body></html>',
    { status: 410, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'public, max-age=86400' } },
  );
}

export const HEAD = GET;
