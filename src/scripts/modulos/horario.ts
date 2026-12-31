export function init() {
  const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const toMin = (hhmm: string) => {
    const [h = 0, m = 0] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };
  const fmt = (hhmm: string) => hhmm.replace(/^0/, '');
  // Crear un Intl.DateTimeFormat es caro: uno por zona horaria, reutilizado
  const formatters = new Map<string, Intl.DateTimeFormat>();
  const formatter = (timeZone: string) => {
    let f = formatters.get(timeZone);
    if (!f) {
      f = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
      formatters.set(timeZone, f);
    }
    return f;
  };

  function render(el: HTMLElement) {
    const tz = el.dataset.tz ?? 'Europe/Madrid';
    const days = (el.dataset.days ?? '').split(',').map(Number);
    const opens = el.dataset.opens ?? '07:30';
    const closes = el.dataset.closes ?? '15:30';
    const parts = Object.fromEntries(
      formatter(tz)
        .formatToParts(new Date())
        .map((p) => [p.type, p.value]),
    );
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday ?? '');
    const now = toMin(`${parts.hour}:${parts.minute}`);
    const open = days.includes(weekday) && now >= toMin(opens) && now < toMin(closes);

    let text: string;
    if (open) {
      text = `Abierto ahora · cierra a las ${fmt(closes)}`;
    } else {
      // Próximo día de apertura
      let d = weekday;
      let offset = 0;
      if (days.includes(weekday) && now < toMin(opens)) offset = 0;
      else {
        do { d = (d + 1) % 7; offset++; } while (!days.includes(d) && offset < 8);
      }
      const when = offset === 0 ? 'hoy' : offset === 1 ? 'mañana' : `el ${DAY_NAMES[d]}`;
      text = `Cerrado · abre ${when} a las ${fmt(opens)}`;
    }
    if (el.hasAttribute('data-clock')) text = `Es Castell · ${parts.hour}:${parts.minute} · ${text}`;
    el.toggleAttribute('data-open', open);
    const t = el.querySelector('.live__text');
    if (t) t.textContent = text;
  }

  const all = () => document.querySelectorAll<HTMLElement>('[data-live-status]').forEach(render);
  // No corre prisa: mientras tanto se ve el horario de reserva («Lunes a viernes…»)
  const whenIdle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
  whenIdle(() => {
    all();
    setInterval(all, 30_000);
  });
}
