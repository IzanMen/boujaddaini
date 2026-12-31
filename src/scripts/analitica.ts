/**
 * Eventos de analítica del estudio SEO, enviados al dataLayer de Tag Manager:
 *
 * click_to_call · whatsapp_click · email_click → ubicación e idioma
 * cta_presupuesto → ubicación e idioma
 * quote_start · photo_upload · generate_lead → los envía el formulario
 *
 * La ubicación sale de data-ubicacion (cabecera, cuerpo, pie, barra, menú).
 * Si Tag Manager no está configurado, el dataLayer simplemente no se lee.
 */
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window { dataLayer?: unknown[] }
}

export function track(event: string, params: Params = {}) {
  (window.dataLayer ||= []).push({ event, idioma: document.documentElement.lang || 'es', ...params });
}

document.addEventListener(
  'click',
  (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('a, button');
    if (!el) return;
    const href = el.getAttribute('href') ?? '';
    let event = el.dataset.evento;
    if (!event) {
      if (href.startsWith('tel:')) event = 'click_to_call';
      else if (href.includes('wa.me/')) event = 'whatsapp_click';
      else if (href.startsWith('mailto:')) event = 'email_click';
    }
    if (!event) return;
    const ubicacion = el.dataset.ubicacion ?? el.closest<HTMLElement>('[data-ubicacion]')?.dataset.ubicacion ?? 'cuerpo';
    track(event, { ubicacion });
  },
  { capture: true },
);
