export function init() {
  const dialog = document.getElementById('menu') as HTMLDialogElement | null;
  if (dialog) {
    const openers = document.querySelectorAll<HTMLElement>('[data-menu-open]');
    let lastOpener: HTMLElement | null = null;

    const setExpanded = (v: boolean) => openers.forEach((b) => b.setAttribute('aria-expanded', String(v)));

    openers.forEach((btn) =>
      btn.addEventListener('click', () => {
        lastOpener = btn;
        dialog.showModal();
        setExpanded(true);
        document.documentElement.style.overflow = 'hidden';
        if (btn.dataset.menuFocus === 'servicios') {
          const target = dialog.querySelector<HTMLElement>('#menu-servicios');
          requestAnimationFrame(() => {
            target?.scrollIntoView({ block: 'nearest' });
            target?.focus({ preventScroll: true });
          });
        }
      }),
    );

    const close = () => dialog.close();
    dialog.addEventListener('close', () => {
      setExpanded(false);
      document.documentElement.style.overflow = '';
      lastOpener?.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      // Cerrar con el botón, al pulsar un enlace interno o al tocar el fondo
      if (t.closest('[data-menu-close]') || t === dialog) close();
      const link = t.closest('a');
      if (link && link.getAttribute('href')?.startsWith('/') && !link.closest('[data-menu-close]')) close();
    });
  }
}
