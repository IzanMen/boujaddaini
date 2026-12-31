/**
 * Las animaciones infinitas (la sombra que se mece en la cabecera, el pulso de
 * la oficina en el mapa…) se pausan mientras su sección no se ve: no gastan
 * CPU ni batería para nada. La sección lleva [data-pausable] y su CSS decide
 * qué se pausa con [data-paused].
 */
export function init() {
  const sections = document.querySelectorAll<HTMLElement>('[data-pausable]');
  if (sections.length) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute('data-paused', !e.isIntersecting);
    });
    sections.forEach((s) => io.observe(s));
  }
}
