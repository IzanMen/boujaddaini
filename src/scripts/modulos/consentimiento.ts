export function init() {
  type Choice = 'granted' | 'denied';
  const KEY = 'eb-consentimiento';
  const box = document.querySelector<HTMLElement>('[data-consent]');
  const gtmId = box?.dataset.gtm;

  if (box && gtmId) {
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() { w.dataLayer.push(arguments); };
    const state = (c: Choice) => ({ ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: c });
    w.gtag('consent', 'default', { ...state('denied'), wait_for_update: 500 });

    let saved: Choice | null = null;
    try { saved = localStorage.getItem(KEY) as Choice | null; } catch { /* navegación privada */ }
    if (saved) w.gtag('consent', 'update', state(saved));

    // Modo básico: Tag Manager solo se descarga cuando se aceptan las cookies.
    // Quien rechaza (o aún no ha elegido) no envía nada a Google.
    let loaded = false;
    const loadTagManager = () => {
      if (loaded) return;
      loaded = true;
      w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
      document.head.append(s);
    };
    if (saved === 'granted') loadTagManager();

    const show = () => { box.hidden = false; };
    if (!saved) show();
    box.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-consent-choice]');
      if (!btn) return;
      const choice = btn.dataset.consentChoice as Choice;
      try { localStorage.setItem(KEY, choice); } catch { /* sin almacenamiento */ }
      w.gtag('consent', 'update', state(choice));
      if (choice === 'granted') loadTagManager();
      box.hidden = true;
    });
    document.querySelectorAll<HTMLButtonElement>('[data-consent-open]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', show);
    });
  }
}
