export function init() {
  document.querySelectorAll<HTMLElement>('[data-ba]').forEach((el) => {
    const input = el.querySelector<HTMLInputElement>('.ba__range');
    if (!input) return;
    const set = (v: number) => {
      el.style.setProperty('--pos', `${v}%`);
      input.setAttribute('aria-valuetext', `${Math.round(v)} % antes, ${Math.round(100 - v)} % después`);
    };
    input.addEventListener('input', () => set(Number(input.value)));

    // Arrastre con ratón o dedo (en horizontal; el scroll vertical sigue libre)
    const fromPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const v = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
      input.value = String(Math.round(v));
      set(v);
    };
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      fromPointer(e);
    });
    el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture(e.pointerId)) fromPointer(e); });
    el.addEventListener('pointerup', (e) => el.releasePointerCapture(e.pointerId));

    // Pequeña pista de movimiento la primera vez que se ve
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io = new IntersectionObserver(([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        let t0 = 0;
        const step = (t: number) => {
          if (!t0) t0 = t;
          const p = Math.min((t - t0) / 1400, 1);
          if (document.activeElement === input || input.value !== '50') return;
          set(50 + Math.sin(p * Math.PI * 2) * 12 * (1 - p));
          if (p < 1) requestAnimationFrame(step); else set(50);
        };
        setTimeout(() => requestAnimationFrame(step), 400);
      }, { threshold: 0.6 });
      io.observe(el);
    }
  });
}
