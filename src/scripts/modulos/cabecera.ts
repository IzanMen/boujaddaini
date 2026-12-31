export function init() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (header) {
    let last = 0;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      header.toggleAttribute('data-scrolled', y > 48);
      // Solo se esconde tras la cabecera de la página y si el menú está cerrado
      const goingDown = y > last + 4;
      const goingUp = y < last - 4;
      if (goingDown && y > window.innerHeight * 0.6) header.setAttribute('data-hidden', '');
      else if (goingUp || y < 48) header.removeAttribute('data-hidden');
      last = y;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    // Si el foco del teclado entra en la cabecera, se muestra
    header.addEventListener('focusin', () => header.removeAttribute('data-hidden'));
    // Primera lectura en el siguiente fotograma: leer scrollY ahora forzaría
    // a maquetar la página entera antes de pintarla
    requestAnimationFrame(() => {
      last = window.scrollY;
      update();
    });
  }
}
