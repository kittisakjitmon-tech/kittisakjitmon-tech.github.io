// One hand-laid cover per post. They are HTML, so the words follow the page
// language and stay sharp at any size. Sizes use cqw: 1 = 1% of the cover width.
import { GLYPHS } from '../board/font5x7.js';

const words = {
  kodkhai: { en: ['Built for one shop', 'Now any shop can join'], th: ['ทำให้ร้านเดียว', 'ตอนนี้ร้านไหนก็ใช้ได้'] },
  'pos-offline': { en: ['No internet?', 'Keep selling', '10 bills waiting'], th: ['เน็ตหลุด', 'ก็ยังขายได้', 'รอส่ง 10 บิล'] },
  'orders-one-screen': { en: ['4 channels', '1 rail', 'Counter'], th: ['4 ช่องทาง', 'ราวเดียว', 'หน้าร้าน'] },
  'bcp-3d-colours': { en: ['Try it', 'on the', 'building'], th: ['ลองสี', 'บนตึก', 'ก่อนสั่ง'] },
  'back-office': {
    en: ['Problems first', 'Nozzle 10 is locked', 'Pump 5 is not paid', 'Credit used: 93%'],
    th: ['เรื่องด่วนขึ้นก่อน', 'หัวจ่าย 10 ถูกล็อก', 'ตู้ 5 ยังไม่รับชำระ', 'ใช้วงเงินไป 93%'],
  },
  'sps-property': { en: ['Find a home', 'on the map'], th: ['หาบ้าน', 'จากแผนที่'] },
  'bpm-creative': { en: ['A logo', 'that turns'], th: ['โลโก้', 'ที่หมุนได้'] },
  'flip-dot-sign': { en: ['How this sign works'], th: ['ป้ายนี้ทำงานยังไง'] },
};

// "FLIP" in dots, with a few discs caught halfway round.
function dotWord(word) {
  const cols = word.length * 6 + 1;
  let out = '';
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < cols; x++) {
      const ch = GLYPHS[word[Math.floor((x - 1) / 6)]];
      const on = x > 0 && y > 0 && y < 8 && ch && ch[y - 1][(x - 1) % 6] === '#';
      const half = on && (x * 7 + y * 3) % 11 === 0;
      out += half
        ? `<ellipse cx="${x + 0.5}" cy="${y + 0.5}" rx=".43" ry=".17" transform="rotate(-45 ${x + 0.5} ${y + 0.5})" fill="#f5c812"/>`
        : `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".42" fill="${on ? '#f5c812' : '#24272b'}"/>`;
    }
  }
  return `<svg viewBox="0 0 ${cols} 9" aria-hidden="true">${out}</svg>`;
}

const COLOURS = ['#f5c812', '#e8752a', '#b3161b', '#6fb43f', '#1b2a7a', '#14161a', '#c9ccd1', '#7b5236', '#3f8fd2', '#d9a441', '#8a8f96', '#0e6b57'];

// A market stall: striped awning, posts and a counter.
const stall = (c) => {
  const stripe = (i) => `<path d="M${i * 20} 0h20v34a10 10 0 0 1-20 0z" fill="${i % 2 ? '#fff' : c}"/>`;
  return `<svg viewBox="0 0 140 120" aria-hidden="true"><path d="M12 30v88M128 30v88" stroke="#14161a" stroke-width="6"/><path d="M6 76h128v42H6z" fill="${c}"/><path d="M0 72h140v10H0z" fill="#14161a"/>${[0, 1, 2, 3, 4, 5, 6].map(stripe).join('')}</svg>`;
};

const draw = {
  kodkhai: (t) => `
    <div class="cv-kk-street">${['#e3242b', '#0e6b57', '#1443c4', '#f5a81c'].map((c, i) => `<span style="--i:${i}">${stall(c)}</span>`).join('')}</div>
    <p class="cv-kk-a">${t[0]}</p>
    <p class="cv-kk-b">${t[1]}</p>`,

  'pos-offline': (t, base) => `
    <img class="cv-pos-shot" src="${base}shots/pos-goods.webp" alt="" loading="lazy" />
    <p class="cv-pos-a">${t[0]}</p>
    <p class="cv-pos-b">${t[1]}</p>
    <svg class="cv-pos-plug" viewBox="0 0 120 40" aria-hidden="true"><path d="M0 22h34" stroke="#14161a" stroke-width="5" fill="none"/><path d="M34 10h12a12 12 0 0 1 0 24H34z" fill="#14161a"/><path d="M58 16h10M58 28h10" stroke="#14161a" stroke-width="4"/><path d="M92 10h-8a12 12 0 0 0 0 24h8z" fill="#1443c4"/><path d="M92 22h28" stroke="#1443c4" stroke-width="5"/></svg>
    <p class="cv-pos-tag"><i></i>${t[2]}</p>`,

  'orders-one-screen': (t) => `
    <div class="cv-ord-rail"></div>
    <div class="cv-ord-row">
      ${[['Grab', '#0f8a43'], ['Shopee', '#ee5a2a'], ['LINE MAN', '#14a37f'], [t[2], '#1443c4']]
        .map(([name, colour], i) => `<div class="cv-ord-slip" style="--c:${colour};--i:${i}"><b>${name}</b><i></i><i></i><i></i></div>`)
        .join('')}
    </div>
    <p class="cv-ord-text"><span>${t[0]}</span> <span>${t[1]}</span></p>`,

  'bcp-3d-colours': (t) => `
    <div class="cv-bcp-wall">${Array.from({ length: 40 }, (_, i) => `<i style="background:${COLOURS[(i * 5 + ((i / 8) | 0) * 3) % COLOURS.length]}"></i>`).join('')}</div>
    <p class="cv-bcp-text"><span>${t[0]}</span><span>${t[1]}</span><span>${t[2]}</span></p>`,

  'back-office': (t) => `
    <ul class="cv-off-list">
      <li style="--c:#e3242b">${t[1]}</li><li style="--c:#e8752a">${t[2]}</li><li style="--c:#f5c812">${t[3]}</li>
    </ul>
    <p class="cv-off-text">${t[0]}</p>`,

  'sps-property': (t, base) => `
    <img class="cv-sps-map" src="${base}shots/crop-sps-map.webp" alt="" loading="lazy" />
    <p class="cv-sps-text"><span>${t[0]}</span><span>${t[1]}</span></p>
    <svg class="cv-sps-pin" viewBox="0 0 60 80" aria-hidden="true"><path d="M30 78C12 54 3 42 3 29a27 27 0 0 1 54 0c0 13-9 25-27 49z" fill="#e3242b"/><circle cx="30" cy="29" r="18" fill="#fff"/><path d="M19 29l11-9 11 9M22 27v11h16V27" fill="none" stroke="#1e3a8a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`,

  'bpm-creative': (t, base) => `
    <p class="cv-bpm-a">${t[0]}</p>
    <img class="cv-bpm-logo" src="${base}shots/crop-bpm-logo.webp" alt="" loading="lazy" />
    <p class="cv-bpm-b">${t[1]}</p>
    <svg class="cv-bpm-turn" viewBox="0 0 200 60" aria-hidden="true"><path d="M8 22c22 34 158 36 182 4" fill="none" stroke="#16123f" stroke-width="6" stroke-linecap="round"/><path d="M172 22l20 0 2 20" fill="none" stroke="#16123f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  'flip-dot-sign': (t) => `
    <div class="cv-dot-sign">${dotWord('FLIP')}</div>
    <p class="cv-dot-text">${t[0]}</p>`,
};

export function cover(slug, lang, base = '') {
  return `<div class="cover cover--${slug}" aria-hidden="true">${draw[slug](words[slug][lang], base)}</div>`;
}
