import '@fontsource/bai-jamjuree/600.css';
import '@fontsource/bai-jamjuree/700.css';
import '@fontsource/ibm-plex-sans-thai-looped/400.css';
import '@fontsource/ibm-plex-sans-thai-looped/500.css';
import '@fontsource/ibm-plex-sans-thai-looped/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './styles.css';

import { content, boardMessages, tickerText } from './content.js';
import { renderPage, renderFooter } from './render.js';
import { initMotion } from './motion.js';

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
};

let lang = root.lang === 'th' ? 'th' : 'en';
let cleanup = null;
let first = true;

// The ticker owns a WebGL canvas, so it is created once and moved back into
// place whenever the page text is re-rendered for another language.
const tickerEl = document.createElement('div');
tickerEl.className = 'ticker';
tickerEl.setAttribute('aria-hidden', 'true');

function paintChrome(c) {
  document.title = c.meta.title;
  document.querySelector('.skip').textContent = c.meta.skip;
  document.querySelectorAll('[data-nav]').forEach((a) => { a.textContent = c.nav[a.dataset.nav]; });
  document.querySelector('.board-hint').textContent = c.hero.boardHint;
  document.querySelector('.lang').setAttribute('aria-label', c.meta.langLabel);
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  const dark = root.dataset.theme === 'dark';
  document.querySelector('.theme').setAttribute('aria-label', dark ? c.meta.themeToLight : c.meta.themeToDark);
}

function paint() {
  const c = content[lang];
  root.lang = lang;
  if (cleanup) cleanup();
  document.querySelector('#main').innerHTML = renderPage(c, lang);
  document.querySelector('[data-ticker-slot]').replaceWith(tickerEl);
  document.querySelector('#foot').innerHTML = renderFooter(c);
  paintChrome(c);
  cleanup = initMotion(document, c, { reduced, first });
  first = false;
  onScroll();
}

// Header progress bar and the experience rail both follow the scroll position.
let scrollRaf = 0;
function onScroll() {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    const max = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--scroll', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : '0');
    const timeline = document.querySelector('[data-timeline]');
    if (timeline && !reduced) {
      const box = timeline.getBoundingClientRect();
      const done = (window.innerHeight * 0.62 - box.top) / box.height;
      timeline.style.setProperty('--tl', Math.min(1, Math.max(0, done)).toFixed(4));
    }
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);

document.querySelectorAll('[data-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.lang === lang) return;
    lang = btn.dataset.lang;
    store.set('kj-lang', lang);
    paint();
  });
});

document.querySelector('.theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  store.set('kj-theme', root.dataset.theme);
  paintChrome(content[lang]);
});

paint();

// three.js is the heavy part, so it loads after the text is on screen.
const board = document.querySelector('#board');
import('./board/flipboard.js')
  .then(({ createFlipBoard }) => {
    createFlipBoard(board.querySelector('.board-stage'), { messages: boardMessages, reduced, scrollTilt: true });
    board.classList.add('is-live');
    createFlipBoard(tickerEl, { mode: 'ticker', text: tickerText, reduced });
  })
  .catch(() => {
    board.classList.add('no-webgl');
    tickerEl.hidden = true;
  });
