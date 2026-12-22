import '../fonts.js';
import '../styles.css';
import '../show.css';
import './covers.css';
import './blog.css';

import { content } from '../content.js';
import { initChrome, paintChrome, paintScroll, pageLang, reduced } from '../chrome.js';

function paint() {
  const lang = pageLang();
  document.title = document.body.dataset[lang === 'th' ? 'titleTh' : 'titleEn'];
  paintChrome(content[lang]);
  paintScroll();
}

initChrome({ onLang: paint, onTheme: paint });
window.addEventListener('scroll', paintScroll, { passive: true });
window.addEventListener('resize', paintScroll);
paint();

const board = document.querySelector('[data-blog-board]');
if (board) {
  import('../board/flipboard.js')
    .then(({ createFlipBoard }) => createFlipBoard(board, { messages: [['BLOG'], ['NOTES'], ['HOW IT', 'WORKS']], reduced }))
    .catch(() => { board.hidden = true; });
}

// Click a screenshot to see it at full size.
const zoom = document.createElement('dialog');
zoom.className = 'zoom';
zoom.innerHTML = '<form method="dialog"><button type="submit"><img alt="" /></button></form>';
document.body.append(zoom);
document.querySelectorAll('.article-body figure img').forEach((img) => {
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'zoom-open';
  img.replaceWith(open);
  open.append(img);
  open.addEventListener('click', () => {
    const big = zoom.querySelector('img');
    big.src = img.src;
    big.alt = img.alt;
    zoom.showModal();
  });
});
