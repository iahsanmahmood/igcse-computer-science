/* Light or dark: the device's setting, until the reader chooses with the button. */
(() => {
  const K = 'cs0478:theme', h = document.documentElement, night = !!document.currentScript.dataset.night;
  const mq = matchMedia('(prefers-color-scheme: dark)');
  let pick = null; try { pick = localStorage.getItem(K) } catch (e) {}
  const now = () => night || (pick ? pick === 'dark' : mq.matches) ? 'dark' : 'light';
  const paint = () => {
    h.dataset.theme = now();
    document.querySelectorAll('[data-cs-theme]').forEach(b => {
      if (night) { b.hidden = true; return }
      b.setAttribute('aria-label', now() === 'dark' ? 'Use light mode' : 'Use dark mode');
      b.title = b.getAttribute('aria-label');
      b.innerHTML = now() === 'dark'
        ? '<svg class="cs-i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>'
        : '<svg class="cs-i" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7z"/></svg>';
    });
  };
  paint();
  mq.addEventListener('change', paint);
  addEventListener('DOMContentLoaded', () => {
    paint();
    document.querySelectorAll('[data-cs-theme]').forEach(b => b.addEventListener('click', () => {
      pick = now() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(K, pick) } catch (e) {}
      paint();
    }));
  });
})();
