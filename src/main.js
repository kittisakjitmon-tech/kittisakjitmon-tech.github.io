import '@fontsource/bai-jamjuree/600.css';
import '@fontsource/bai-jamjuree/700.css';
import '@fontsource/ibm-plex-sans-thai-looped/400.css';
import '@fontsource/ibm-plex-sans-thai-looped/500.css';
import '@fontsource/ibm-plex-sans-thai-looped/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './styles.css';

import { content, boardMessages } from './content.js';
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
  document.querySelector('#foot').innerHTML = renderFooter(c);
  paintChrome(c);
  cleanup = initMotion(document, c, { reduced, first });
  first = false;
}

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
    createFlipBoard(board.querySelector('.board-stage'), { messages: boardMessages, reduced });
    board.classList.add('is-live');
  })
  .catch(() => {
    board.classList.add('no-webgl');
  });
