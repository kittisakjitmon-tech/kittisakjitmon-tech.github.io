// The parts every page shares: language and theme switches in the header.
const root = document.documentElement;

const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
};

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pageLang = () => (root.lang === 'th' ? 'th' : 'en');

export function paintChrome(c) {
  const lang = pageLang();
  document.querySelector('.skip').textContent = c.meta.skip;
  document.querySelectorAll('[data-nav]').forEach((a) => { a.textContent = c.nav[a.dataset.nav]; });
  document.querySelector('.lang').setAttribute('aria-label', c.meta.langLabel);
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  const dark = root.dataset.theme === 'dark';
  document.querySelector('.theme').setAttribute('aria-label', dark ? c.meta.themeToLight : c.meta.themeToDark);
}

export function initChrome({ onLang, onTheme }) {
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.lang === pageLang()) return;
      root.lang = btn.dataset.lang;
      store.set('kj-lang', root.lang);
      onLang(root.lang);
    });
  });
  document.querySelector('.theme').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('kj-theme', root.dataset.theme);
    onTheme();
  });
}

// Header progress bar: --scroll runs from 0 to 1 down the page.
export function paintScroll() {
  const max = root.scrollHeight - window.innerHeight;
  root.style.setProperty('--scroll', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : '0');
}
