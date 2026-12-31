/**
 * Barra de desplazamiento propia (src/components/layout/ScrollBar.astro).
 * Solo se activa con ratón: oculta la nativa y sitúa la píldora según el
 * desplazamiento. Se arrastra, y un clic en el carril salta a ese punto.
 */
export function init() {
  const bar = document.querySelector<HTMLElement>('[data-scrollbar]');
  const thumb = bar?.querySelector<HTMLElement>('[data-scrollbar-thumb]');
  if (!bar || !thumb || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const root = document.documentElement;
  root.classList.add('has-sb');

  let thumbH = 0;
  let track = 0;
  let hideTimer = 0;
  let raf = 0;

  const measure = () => {
    track = bar.clientHeight;
    const ratio = innerHeight / root.scrollHeight;
    thumbH = Math.max(48, Math.round(track * ratio));
    thumb.style.setProperty('--h', `${thumbH}px`);
  };
  const place = () => {
    raf = 0;
    const max = root.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    thumb.style.setProperty('--y', `${Math.round(p * (track - thumbH))}px`);
  };
  const show = () => {
    bar.setAttribute('data-active', '');
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => bar.removeAttribute('data-active'), 1100);
  };

  addEventListener('scroll', () => { show(); if (!raf) raf = requestAnimationFrame(place); }, { passive: true });
  addEventListener('resize', () => { measure(); place(); });
  // La página cambia de alto al cargar imágenes o abrir acordeones
  new ResizeObserver(() => { measure(); place(); }).observe(document.body);

  // Arrastrar la píldora
  let startY = 0;
  let startScroll = 0;
  thumb.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    thumb.setPointerCapture(e.pointerId);
    bar.setAttribute('data-dragging', '');
    startY = e.clientY;
    startScroll = scrollY;
    root.style.scrollBehavior = 'auto';
  });
  thumb.addEventListener('pointermove', (e) => {
    if (!bar.hasAttribute('data-dragging')) return;
    const max = root.scrollHeight - innerHeight;
    scrollTo(0, startScroll + ((e.clientY - startY) / (track - thumbH)) * max);
  });
  const stop = () => { bar.removeAttribute('data-dragging'); root.style.scrollBehavior = ''; };
  thumb.addEventListener('pointerup', stop);
  thumb.addEventListener('pointercancel', stop);

  // Clic en el carril: centra la píldora en ese punto
  bar.addEventListener('pointerdown', (e) => {
    if (e.target !== bar) return;
    const rect = bar.getBoundingClientRect();
    const p = (e.clientY - rect.top - thumbH / 2) / (track - thumbH);
    scrollTo({ top: Math.min(1, Math.max(0, p)) * (root.scrollHeight - innerHeight) });
  });

  measure();
  place();
}
