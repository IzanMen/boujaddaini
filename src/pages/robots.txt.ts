/**
 * robots.txt del estudio: un solo grupo para todos los rastreadores (si se crea
 * un grupo con nombre propio, ese rastreador deja de aplicar las reglas
 * generales). Buscadores y asistentes de IA quedan permitidos.
 * En el entorno de pruebas (PUBLIC_NOINDEX=true) se bloquea todo.
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const staging = import.meta.env.PUBLIC_NOINDEX === 'true';
  const body = staging
    ? 'User-agent: *\nDisallow: /\n'
    : [
        '# robots.txt · elboujaddaini.com',
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        '',
        `Sitemap: ${new URL('sitemap-index.xml', site).href}`,
        '',
      ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
