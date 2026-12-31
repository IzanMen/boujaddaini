export function init() {
  const root = document.querySelector<HTMLElement>('[data-coverage]');
  if (root) {
    const items = root.querySelectorAll<HTMLElement>('[data-town]');
    const on = (name: string | undefined, v: boolean) =>
      items.forEach((el) => { if (el.dataset.town === name) el.classList.toggle('is-on', v); });
    items.forEach((el) => {
      const name = el.dataset.town;
      el.addEventListener('pointerenter', () => on(name, true));
      el.addEventListener('pointerleave', () => on(name, false));
    });
  }
}
