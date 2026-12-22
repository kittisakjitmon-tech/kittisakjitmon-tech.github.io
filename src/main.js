import './fonts.js';
import './styles.css';
import './show.css';
import './blog/covers.css';

import { content, boardMessages, tickerText } from './content.js';
import { renderPage, renderFooter } from './render.js';
import { initMotion } from './motion.js';
import { createShowcase } from './showcase.js';
import { initChrome, paintChrome, paintScroll, pageLang, reduced } from './chrome.js';

let cleanup = null;
let first = true;

// The ticker and the screenshot wall own WebGL canvases, so each is created
// once and moved back into place whenever the text is re-rendered.
const tickerEl = document.createElement('div');
tickerEl.className = 'ticker';
tickerEl.setAttribute('aria-hidden', 'true');
const wallEl = document.createElement('div');
wallEl.className = 'wall';
wallEl.setAttribute('role', 'img');
const showcase = createShowcase({ lang: pageLang(), enabled: !reduced });

function paint() {
  const lang = pageLang();
  const c = content[lang];
  if (cleanup) cleanup();
  document.title = c.meta.title;
  document.querySelector('#main').innerHTML = renderPage(c, lang);
  document.querySelector('[data-ticker-slot]').replaceWith(tickerEl);
  document.querySelector('[data-wall-slot]').replaceWith(wallEl);
  document.querySelector('#foot').innerHTML = renderFooter(c);
  document.querySelector('.board-hint').textContent = c.hero.boardHint;
  paintChrome(c);
  showcase.mount(document.querySelector('[data-show]'), lang);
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
    paintScroll();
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

initChrome({ onLang: paint, onTheme: () => paintChrome(content[pageLang()]) });
paint();
// The sections are written by this script, so a link such as #work-bcp is followed here.
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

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

// The wall starts when the Work section is near. With reduced motion it never
// does, and the section keeps its ordinary pictures.
if (!reduced) {
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      showcase.start(wallEl).catch(showcase.stop);
    },
    { rootMargin: '900px' },
  );
  near.observe(wallEl);
}
