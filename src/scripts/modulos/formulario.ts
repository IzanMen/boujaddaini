import { track } from '../analitica';
import { comprimirFotos } from '../fotos';

export function init() {
  const form = document.querySelector<HTMLFormElement>('form[data-form]');
  if (form) {
    const formId = form.dataset.form ?? 'presupuesto';
    const status = form.querySelector<HTMLElement>('[data-form-status]');
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const fileInput = form.querySelector<HTMLInputElement>('input[type="file"]');
    const list = form.querySelector<HTMLUListElement>('[data-drop-list]');
    const dropText = form.querySelector<HTMLElement>('[data-drop-text]');
    let started = false;
    let fotos: File[] = [];
    // Marca de tiempo real de carga para el antispam (tiempo mínimo de relleno)
    const t = form.querySelector<HTMLInputElement>('input[name="t"]');
    if (t) t.value = String(Date.now());

    const MENSAJES: Record<string, string> = {
      nombre: 'Escribe tu nombre para saber a quién llamar.',
      telefono: 'Escribe un teléfono de al menos 9 cifras.',
      email: 'Revisa el email: parece que le falta algo.',
      municipio: 'Elige el municipio de la obra.',
      servicio: 'Elige el tipo de obra.',
      consentimiento: 'Necesitamos tu permiso para responder a la solicitud.',
    };

    const fields = () => [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input[name]:not([type=hidden]):not([name=web]), select, textarea')];
    const showError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      const ok = el.checkValidity();
      el.setAttribute('aria-invalid', String(!ok));
      const errId = (el.getAttribute('aria-describedby') ?? '').split(' ').find((id) => id.endsWith('-err'));
      const err = errId ? document.getElementById(errId) : null;
      if (err) err.textContent = ok ? '' : MENSAJES[el.name] ?? 'Revisa este campo.';
      return ok;
    };

    form.addEventListener('input', (e) => {
      if (!started) { started = true; track('quote_start', { form_id: formId }); }
      const el = e.target as HTMLInputElement;
      if (el.getAttribute('aria-invalid') === 'true') showError(el);
    });
    form.addEventListener('focusout', (e) => {
      const el = e.target as HTMLInputElement;
      if (el.name && el.type !== 'file' && el.value) showError(el);
    });

    // Fotos: se comprimen en el propio navegador antes de enviarlas
    const renderList = () => {
      if (!list) return;
      list.replaceChildren(...fotos.map((f) => {
        const li = document.createElement('li');
        li.textContent = `${f.name} · ${(f.size / 1024 / 1024).toFixed(1)} MB`;
        return li;
      }));
      if (dropText) dropText.textContent = fotos.length ? `${fotos.length} foto${fotos.length > 1 ? 's' : ''} lista${fotos.length > 1 ? 's' : ''} para enviar` : 'Añade fotos del espacio: nos ayudan a preparar la visita';
    };
    fileInput?.addEventListener('change', async () => {
      const picked = [...(fileInput.files ?? [])].slice(0, 6);
      if (dropText) dropText.textContent = 'Preparando las fotos…';
      fotos = await comprimirFotos(picked);
      renderList();
      if (fotos.length) track('photo_upload', { form_id: formId, numero: fotos.length });
    });
    const drop = form.querySelector('.drop');
    drop?.addEventListener('dragover', () => drop.classList.add('is-over'));
    drop?.addEventListener('dragleave', () => drop.classList.remove('is-over'));
    drop?.addEventListener('drop', () => drop.classList.remove('is-over'));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const invalid = fields().filter((el) => !showError(el));
      if (invalid.length) { invalid[0]?.focus(); return; }

      const data = new FormData(form);
      data.delete('fotos');
      fotos.forEach((f) => data.append('fotos', f, f.name));
      button?.setAttribute('aria-busy', 'true');
      if (status) { status.dataset.state = ''; status.textContent = 'Enviando…'; }

      try {
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.message ?? 'error');
        track('generate_lead', { form_id: formId, servicio: String(data.get('servicio') ?? ''), municipio: String(data.get('municipio') ?? '') });
        form.classList.add('is-sent');
        if (status) {
          status.dataset.state = 'ok';
          status.innerHTML = '<strong>Solicitud enviada.</strong> Gracias. Te llamamos en horario de oficina, de lunes a viernes de 7:30 a 15:30, para concertar la visita.';
          status.focus?.();
        }
      } catch (err) {
        if (status) {
          status.dataset.state = 'error';
          status.innerHTML = 'No hemos podido enviar la solicitud. Llámanos al <a href="tel:+34696242576">696&nbsp;24&nbsp;25&nbsp;76</a> o escríbenos por <a href="https://wa.me/34696242576" target="_blank" rel="noopener">WhatsApp</a> y te atendemos igual.';
        }
      } finally {
        button?.removeAttribute('aria-busy');
      }
    });
  }
}
