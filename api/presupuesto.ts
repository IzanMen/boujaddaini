/**
 * POST /api/presupuesto · Solicitudes de presupuesto de la web.
 *
 * - Valida los campos en el servidor (aunque el navegador ya lo haga).
 * - Antispam invisible: campo trampa y tiempo mínimo de relleno.
 * - Límite de envíos por IP.
 * - Envía la solicitud, con las fotos, al buzón de la empresa (LEAD_TO) y una
 *   copia automática al cliente si ha dejado su email.
 * - Responde JSON al formulario con JavaScript y redirige a /gracias/ sin él.
 *
 * Variables de entorno: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, LEAD_TO, LEAD_FROM.
 */
import nodemailer from 'nodemailer';

const MUNICIPIOS = ['Maó', 'Es Castell', 'Sant Lluís', 'Alaior', 'Es Mercadal', 'Es Migjorn Gran', 'Ferreries', 'Ciutadella', 'Otro'];
const SERVICIOS = [
  'Reforma integral', 'Baño', 'Cocina', 'Obra nueva', 'Casa antigua', 'Pared seca o piedra', 'Tejado o fachada',
  'Humedades o impermeabilización', 'Piscina', 'Reparación o mantenimiento', 'Otra obra',
];
const MAX_FOTOS = 6;
const MAX_BYTES = 4.2 * 1024 * 1024;
const LIMITE = { envios: 5, ventanaMs: 10 * 60 * 1000 };
const visitas = new Map<string, { n: number; desde: number }>();

const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
const text = (v: FormDataEntryValue | null, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function errorPage(mensaje: string) {
  return new Response(
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>No se ha podido enviar · Obras El Boujaddaini</title><body style="font:18px/1.5 Georgia,serif;max-width:36rem;margin:12vh auto;padding:0 1.5rem;color:#101913;background:#f3eee5"><h1 style="font-weight:400">No se ha podido enviar la solicitud</h1><p>${escape(mensaje)}</p><p>Llámanos al <a href="tel:+34696242576">696 24 25 76</a> o escríbenos por <a href="https://wa.me/34696242576">WhatsApp</a>.</p><p><a href="/">Volver al inicio</a></p></body></html>`,
    { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: Request): Promise<Response> {
  const quiereJson = (request.headers.get('accept') ?? '').includes('application/json');
  const fallo = (status: number, message: string) => (quiereJson ? json(status, { ok: false, message }) : errorPage(message));
  const exito = () =>
    quiereJson ? json(200, { ok: true }) : new Response(null, { status: 303, headers: { Location: '/gracias/', 'Cache-Control': 'no-store' } });

  // Límite de envíos por IP (por instancia de la función)
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || 'desconocida';
  const ahora = Date.now();
  const v = visitas.get(ip);
  if (v && ahora - v.desde < LIMITE.ventanaMs) {
    if (v.n >= LIMITE.envios) return fallo(429, 'Has enviado varias solicitudes seguidas. Espera unos minutos.');
    v.n++;
  } else visitas.set(ip, { n: 1, desde: ahora });

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return fallo(400, 'La solicitud no tiene el formato esperado.');
  }

  // Antispam: el campo trampa debe llegar vacío y el formulario no se rellena en 2 segundos
  const t = Number(data.get('t'));
  if (text(data.get('web'), 200) || (Number.isFinite(t) && t > 0 && ahora - t < 2000)) return exito();

  const nombre = text(data.get('nombre'), 120);
  const telefono = text(data.get('telefono'), 25);
  const email = text(data.get('email'), 160);
  const municipio = text(data.get('municipio'), 40);
  const servicio = text(data.get('servicio'), 60);
  const mensaje = text(data.get('mensaje'), 4000);
  const idioma = text(data.get('idioma'), 2) || 'es';
  const formId = text(data.get('form_id'), 60) || 'presupuesto';

  if (!nombre) return fallo(400, 'Falta el nombre.');
  if (telefono.replace(/\D/g, '').length < 9) return fallo(400, 'El teléfono no es válido.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fallo(400, 'El email no es válido.');
  if (!MUNICIPIOS.includes(municipio)) return fallo(400, 'Elige el municipio de la obra.');
  if (!SERVICIOS.includes(servicio)) return fallo(400, 'Elige el tipo de obra.');
  if (data.get('consentimiento') !== 'si') return fallo(400, 'Falta aceptar la política de privacidad.');

  const fotos = data.getAll('fotos').filter((f): f is File => typeof f !== 'string' && f.size > 0).slice(0, MAX_FOTOS);
  let total = 0;
  const attachments = [];
  for (const f of fotos) {
    if (!f.type.startsWith('image/')) continue;
    total += f.size;
    if (total > MAX_BYTES) break;
    attachments.push({ filename: f.name.replace(/[^\w.\- ]+/g, '_').slice(0, 80), content: Buffer.from(await f.arrayBuffer()), contentType: f.type });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, LEAD_TO, LEAD_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !LEAD_TO) {
    console.error('[presupuesto] Faltan las variables SMTP_* o LEAD_TO');
    return fallo(503, 'El formulario no está disponible en este momento.');
  }

  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT ?? 465),
    secure: Number(SMTP_PORT ?? 465) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  const from = LEAD_FROM ?? `Web Obras El Boujaddaini <${SMTP_USER}>`;
  const filas: [string, string][] = [
    ['Nombre', nombre], ['Teléfono', telefono], ['Email', email || '—'], ['Municipio', municipio],
    ['Tipo de obra', servicio], ['Mensaje', mensaje || '—'], ['Fotos', String(attachments.length)],
    ['Formulario', `${formId} (${idioma})`],
  ];

  try {
    await transport.sendMail({
      from,
      to: LEAD_TO,
      ...(email ? { replyTo: `${nombre} <${email}>` } : {}),
      subject: `Solicitud de presupuesto: ${servicio} en ${municipio} · ${nombre}`,
      text: filas.map(([k, val]) => `${k}: ${val}`).join('\n'),
      html: `<table cellpadding="8" style="font:15px/1.5 Arial,sans-serif;border-collapse:collapse">${filas
        .map(([k, val]) => `<tr><th align="left" style="border-bottom:1px solid #ddd;color:#555">${k}</th><td style="border-bottom:1px solid #ddd;white-space:pre-wrap">${escape(val)}</td></tr>`)
        .join('')}</table><p style="font:13px Arial,sans-serif;color:#777">Llamar: <a href="tel:${escape(telefono.replace(/[^\d+]/g, ''))}">${escape(telefono)}</a></p>`,
      attachments,
    });

    if (email) {
      await transport.sendMail({
        from,
        to: email,
        subject: 'Hemos recibido tu solicitud · Obras El Boujaddaini',
        text: `Hola, ${nombre}:\n\nHemos recibido tu solicitud de presupuesto (${servicio} en ${municipio}). Te llamamos en horario de oficina, de lunes a viernes de 7:30 a 15:30, para concertar la visita.\n\nSi lo necesitas antes, llámanos al 696 24 25 76 o escríbenos por WhatsApp: https://wa.me/34696242576\n\nObras El Boujaddaini\nAv. d'es Castell, 12 · 07720 Es Castell, Menorca`,
      }).catch((e: unknown) => console.error('[presupuesto] No se pudo enviar la copia al cliente', e));
    }
  } catch (e) {
    console.error('[presupuesto] Error al enviar', e);
    return fallo(502, 'No hemos podido enviar la solicitud.');
  }

  return exito();
}

export function GET(): Response {
  return new Response('Método no permitido', { status: 405, headers: { Allow: 'POST' } });
}
