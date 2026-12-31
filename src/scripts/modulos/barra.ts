export function init() {
  const bar = document.querySelector<HTMLElement>('[data-action-bar]');
  const hero = document.querySelector('[data-hero]');
  const quote = document.querySelector('[data-quote]');
  if (bar) {
    let pastHero = !hero;
    let quoteVisible = false;
    const sync = () => bar.toggleAttribute('data-visible', pastHero && !quoteVisible);
    if (hero) new IntersectionObserver(([e]) => { pastHero = !e?.isIntersecting; sync(); }, { threshold: 0.15 }).observe(hero);
    if (quote) new IntersectionObserver(([e]) => { quoteVisible = !!e?.isIntersecting; sync(); }, { threshold: 0.2 }).observe(quote);
    sync();
  }
}
