import { links } from './content.js';
import { projects, extras, shotUrl } from './work.js';
import { posts } from './blog/posts.js';
import { cover } from './blog/covers.js';

const esc = (value) =>
  String(value).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

const ext = (href) => `href="${esc(href)}" target="_blank" rel="noopener"`;

const icon = (paths) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

// One icon per "What I built" card, in the same order as the copy.
const BUILT_ICONS = [
  icon('<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>'),
  icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14v3M12 12v5M16 15v2"/>'),
  icon('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>'),
  icon('<path d="M4 6h16M4 12h9M4 18h6"/><path d="M15 17l2.5 2.5L22 15"/>'),
  icon('<path d="M4 5h16v11H9l-5 4V5z"/><path d="M12 8v5M9.5 10.5h5"/>'),
  icon('<path d="M4 10v4h3l7 4V6l-7 4H4z"/><path d="M17.5 9a4 4 0 010 6"/>'),
];

// Nozzle colours, the way grades are colour-coded at the pump.
const FUELS = ['#1443c4', '#e8752a', '#2e9e5b', '#f5c812'];

// Pump-totalizer wheels. Each wheel holds 0-9 twice so it can roll a full turn.
// The inline transform is the resting position, so the number is right even without JS.
function wheels(value) {
  const strip = Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join('');
  return String(value)
    .padStart(3, '0')
    .split('')
    .map(
      (d) =>
        `<span class="wheel"><span class="wheel-strip" data-digit="${d}" style="transform:translateY(-${(10 + Number(d)) * 1.5}em)">${strip}</span></span>`,
    )
    .join('');
}

const node = ([title, text], mod = '') =>
  `<div class="node${mod ? ` node--${mod}` : ''}"><h4>${esc(title)}</h4><p>${esc(text)}</p></div>`;

function intro(c) {
  const h = c.hero;
  const name = ['Kittisak', 'Jitmon']
    .map((word) => `<span class="name-line">${[...word].map((ch) => `<span class="ch">${ch}</span>`).join('')}</span>`)
    .join(' ');
  return `
  <section class="intro">
    <div class="wrap intro-grid">
      <div class="intro-main">
        <h1 class="name" aria-label="Kittisak Jitmon"><span aria-hidden="true">${name}</span></h1>
        <p class="role" data-rise>${esc(h.role)}</p>
        <p class="status" data-rise><i aria-hidden="true"></i>${esc(h.status)}</p>
        <p class="lead" data-rise>${esc(h.lead)}</p>
        <p class="lead lead--quiet" data-rise>${esc(h.now)}</p>
        <div class="actions" data-rise>
          <a class="btn" href="mailto:${links.email}">${esc(h.email)}</a>
          <a class="btn btn--line" href="${links.resumeEn}" download>${esc(h.resumeEn)}</a>
          <a class="btn btn--line" href="${links.resumeTh}" download>${esc(h.resumeTh)}</a>
        </div>
      </div>
      <aside class="intro-side" data-rise>
        <div class="portrait-wrap" data-portrait>
          <img class="portrait" src="kittisak.webp" width="442" height="698" alt="${esc(h.photoAlt)}" />
        </div>
        <dl class="facts">
          ${h.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
      </aside>
    </div>
  </section>
  <div data-ticker-slot></div>`;
}

// A drawn stand-in for the product: BOS screens are private, so this is an
// illustration with sample data, and the caption says so.
function mock(m) {
  const levels = [18, 64, 47, 81];
  const bars = [22, 30, 41, 55, 48, 62, 78, 96, 84, 70, 58, 44];
  return `
      <figure class="mock">
        <div class="mock-stage" data-mock aria-hidden="true">
          <div class="win">
            <div class="win-bar"><i></i><i></i><i></i><span>${esc(m.window)}</span></div>
            <div class="win-body">
              <div class="dash-side"><b></b><b></b><b></b><b></b><b></b></div>
              <div class="dash-main">
                <div class="dash-card dash-alerts">
                  <h5>${esc(m.alertsTitle)}</h5>
                  <ul>${m.alerts.map(([label, value]) => `<li><span>${esc(label)}</span><b>${esc(value)}</b></li>`).join('')}</ul>
                </div>
                <div class="dash-card dash-tanks">
                  <h5>${esc(m.tanksTitle)}</h5>
                  <div class="tanks">
                    ${m.tanks
                      .map(
                        (name, i) =>
                          `<div class="tank${levels[i] < 25 ? ' is-low' : ''}"><div class="tank-glass"><i style="height:${levels[i]}%;background:${FUELS[i]}"></i></div><span>${esc(name)}</span></div>`,
                      )
                      .join('')}
                  </div>
                </div>
                <div class="dash-card dash-sales">
                  <h5>${esc(m.salesTitle)}</h5>
                  <div class="bars">${bars.map((h) => `<i${h > 90 ? ' class="is-peak"' : ''} style="height:${h}%"></i>`).join('')}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="pos">
            <div class="pos-status" data-pos-status data-state="ok" data-offline="${esc(m.offline)}" data-sync="${esc(m.syncing)}" data-ok="${esc(m.synced)}"><i></i><span>${esc(m.synced)}</span></div>
            <div class="pos-grades">${m.tanks.map((name, i) => `<span style="background:${FUELS[i]}${i === 3 ? ';color:#14161a' : ''}">${esc(name)}</span>`).join('')}</div>
            <div class="pos-read"><span>${esc(m.total)}</span><b data-pos-total>1,250.00</b></div>
            <div class="pos-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '.', 0, 'C'].map((k) => `<span>${k}</span>`).join('')}</div>
            <div class="pos-pay">${esc(m.pay)}</div>
          </div>
        </div>
        <figcaption class="note">${esc(m.caption)}</figcaption>
      </figure>`;
}

function bos(c) {
  const b = c.bos;
  return `
  <section id="bos" class="band band--surface">
    <div class="wrap">
      <h2>${esc(b.title)}</h2>
      <div class="split">
        <p class="lead">${esc(b.intro)}</p>
        <dl class="facts facts--wide">
          ${b.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
      </div>

      ${mock(b.mock)}

      <ul class="meters" data-meters>
        ${b.meters
          .map(
            (m) => `
        <li class="meter">
          <span class="meter-read" aria-hidden="true"><span class="wheels">${wheels(m.value)}</span>${m.plus ? '<span class="meter-plus">+</span>' : ''}</span>
          <span class="meter-label"><span class="sr-only">${m.value}${m.plus ? '+' : ''} </span>${esc(m.label)}</span>
        </li>`,
          )
          .join('')}
      </ul>

      <h3 class="sub">${esc(b.archTitle)}</h3>
      <div class="arch" data-arch>
        <div class="arch-row arch-row--2">${node(b.arch.web)}${node(b.arch.pos)}</div>
        <div class="arch-link arch-link--2" aria-hidden="true"><i></i><i></i></div>
        <div class="arch-row">${node(b.arch.rules, 'rules')}</div>
        <div class="arch-link" aria-hidden="true"><i></i></div>
        <div class="arch-row">${node(b.arch.api, 'api')}</div>
        <div class="arch-link arch-link--3" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="arch-row arch-row--3">${node(b.arch.db)}${node(b.arch.llm)}${node(b.arch.line)}</div>
      </div>

      <h3 class="sub">${esc(b.builtTitle)}</h3>
      <ul class="cards" data-stagger>
        ${b.built
          .map(
            ([title, text], i) =>
              `<li class="card"><span class="card-icon">${BUILT_ICONS[i]}</span><h4>${esc(title)}</h4><p>${esc(text)}</p></li>`,
          )
          .join('')}
      </ul>

      <h3 class="sub">${esc(b.pipeTitle)}</h3>
      <p class="lead lead--narrow">${esc(b.pipeIntro)}</p>
      <div class="pipe" data-pipe>
        <ol class="pipe-steps">
          ${b.pipeSteps
            .map(
              (label, i, all) => `
          <li data-state="done">
            <span class="pipe-dot">${i + 1}</span>
            ${i < all.length - 1 ? '<i class="seg" aria-hidden="true"><b></b></i>' : ''}
            <span class="pipe-label">${esc(label)}</span>
          </li>`,
            )
            .join('')}
        </ol>
        <div class="pipe-bar">
          <button type="button" class="btn btn--line" data-pipe-run>${esc(b.pipeAgain)}</button>
          <p class="pipe-status" aria-live="polite">${esc(b.pipeDone)}</p>
        </div>
        <p class="note">${esc(b.pipeNote)}</p>
      </div>
    </div>
  </section>`;
}

const picture = (shot, alt) =>
  `<img src="${shotUrl(shot)}" width="1440" height="900" loading="lazy" decoding="async" alt="${esc(alt)}" />`;

// The showcase: project text on the left, one three.js sign on the right that
// flips to whichever project is being read. Without WebGL, or with reduced
// motion, each project shows its own row of pictures instead.
function show(c, lang) {
  const t = c.show;
  const label = { live: t.live, try: t.try, source: t.source };
  const beat = (p, i) => {
    const x = p[lang];
    return `
        <article class="beat${i ? '' : ' is-on'}" id="work-${p.id}" data-beat="${i}">
          <span class="beat-icon">${p.icon}</span>
          <h3>${esc(x.name)}</h3>
          <p class="beat-kind">${esc(x.kind)}</p>
          <div class="beat-shots">
            ${p.shots.map((s, k) => `<figure>${picture(s, `${x.name}: ${x.captions[k]}`)}<figcaption>${esc(x.captions[k])}${p.sample ? `, ${esc(t.sample)}` : ''}</figcaption></figure>`).join('')}
          </div>
          <p class="beat-text">${esc(x.text)}</p>
          <ul class="chips" aria-label="${esc(t.stack)}">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
          <div class="actions">
            <a class="btn" href="blog/${p.post}/">${esc(t.read)}</a>
            ${p.links.map(([kind, href]) => `<a class="btn btn--line" ${ext(href)}>${esc(label[kind])}</a>`).join('')}
          </div>
        </article>`;
  };
  return `
  <section id="work" class="band band--asphalt show">
    <div class="wrap">
      <div class="show-head">
        <h2>${esc(t.title)}</h2>
        <p class="lead">${esc(t.lead)}</p>
      </div>
      <div class="show-grid" data-show>
        <div class="show-stage">
          <div data-wall-slot></div>
          <div class="show-bar">
            <p class="show-cap"><b data-cap-name></b> <span data-cap></span> <em data-sample>${esc(t.sample)}</em></p>
            <div class="show-ctl">
              <span class="lamps" data-lamps aria-hidden="true"></span>
              <button type="button" data-turn="-1" aria-label="${esc(t.prev)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
              <button type="button" data-turn="1" aria-label="${esc(t.next)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            </div>
          </div>
        </div>
        <div class="beats">${projects.map(beat).join('')}
        </div>
      </div>
      <h3 class="sub">${esc(t.also)}</h3>
      <div class="extras">
        ${extras
          .map(
            (p) => `
        <a class="extra" ${ext(p.href)}>
          <span class="extra-shot">${picture(p.shot, p[lang].name)}</span>
          <span class="extra-text"><b>${esc(p[lang].name)}</b><span>${esc(p[lang].text)}</span><span class="extra-go">${esc(label[p.link])}</span></span>
        </a>`,
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

export const postCard = (post, lang, base = '', mod = '') => `
        <a class="post${mod ? ` post--${mod}` : ''}" href="${base}blog/${post.slug}/">
          ${cover(post.slug, lang, base)}
          <span class="post-title">${esc(post[lang].title)}</span>
          <span class="post-desc">${esc(post[lang].desc)}</span>
        </a>`;

function blog(c, lang) {
  const b = c.blog;
  return `
  <section id="blog" class="band band--dots">
    <div class="wrap">
      <div class="blog-head">
        <div><h2>${esc(b.title)}</h2><p class="lead">${esc(b.lead)}</p></div>
        <a class="btn btn--line" href="blog/">${esc(b.all)}</a>
      </div>
      <div class="posts posts--home" data-stagger>
        ${posts.slice(0, 5).map((p, i) => postCard(p, lang, '', i ? '' : 'big')).join('')}
      </div>
    </div>
  </section>`;
}

function experience(c) {
  const e = c.experience;
  const item = (j, badge) => `
        <li class="tl-item${j.now ? ' is-now' : ''}">
          <div class="tl-when">
            <p class="tl-years">${esc(j.years)}</p>
            ${badge ? `<p class="tl-badge${j.now ? ' tl-badge--now' : ''}">${esc(badge)}</p>` : ''}
          </div>
          <div class="tl-body">
            <h3>${esc(j.role)}</h3>
            <p class="quiet">${esc(j.org)}</p>
            ${j.text ? `<p>${esc(j.text)}</p>` : ''}
          </div>
        </li>`;
  return `
  <section id="experience" class="band band--surface">
    <div class="wrap">
      <h2>${esc(e.title)}</h2>
      <ol class="timeline" data-timeline>
        <li class="tl-rail" aria-hidden="true"><b></b></li>
        ${e.jobs.map((j) => item(j, j.now ? e.nowLabel : '')).join('')}
        ${item(e.edu, e.eduTitle)}
      </ol>
    </div>
  </section>`;
}

// Split "a, b (c, d), e" on the commas that are not inside brackets.
const splitList = (text) => text.split(/,\s*(?![^()]*\))/);

function skills(c) {
  const s = c.skills;
  return `
  <section id="skills" class="band band--dots">
    <div class="wrap">
      <h2>${esc(s.title)}</h2>
      <div class="skill-grid" data-stagger>
        ${s.groups
          .map(
            ([title, list]) =>
              `<section class="skill"><h3>${esc(title)}</h3><ul class="chips">${splitList(list).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`,
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

function contact(c, lang) {
  const t = c.contact;
  const r = t.receipt;
  const today = new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-GB', { dateStyle: 'medium' }).format(new Date());
  return `
  <section id="contact" class="band band--asphalt">
    <div class="wrap contact-grid">
      <div>
        <h2>${esc(t.title)}</h2>
        <p class="lead">${esc(t.text)}</p>
        <p class="mail"><a href="mailto:${links.email}">${links.email}</a></p>
        <div class="actions">
          <a class="btn" href="mailto:${links.email}">${esc(t.email)}</a>
          <button type="button" class="btn btn--line" data-copy="${links.email}" data-copied="${esc(t.copied)}">${esc(t.copy)}</button>
        </div>
        <ul class="inline-links inline-links--stack">
          <li><a ${ext(links.linkedin)}>${esc(t.linkedin)}</a></li>
          <li><a ${ext(links.github)}>${esc(t.github)}</a></li>
          <li><a href="${links.resumeEn}" download>${esc(t.resumeEn)}</a></li>
          <li><a href="${links.resumeTh}" download>${esc(t.resumeTh)}</a></li>
        </ul>
      </div>
      <div class="receipt-slot" data-receipt aria-hidden="true">
        <div class="receipt">
          <p class="receipt-head">Kittisak Jitmon</p>
          <p class="receipt-center">${esc(r.role)}<br />${esc(r.place)}</p>
          <div class="receipt-rule"></div>
          <p class="receipt-line"><span>${esc(r.date)}</span><span>${esc(today)}</span></p>
          <div class="receipt-rule"></div>
          ${r.items.map((item) => `<p class="receipt-line"><span>${esc(item)}</span><span>1</span></p>`).join('')}
          <div class="receipt-rule"></div>
          <p class="receipt-line receipt-line--total"><span>${esc(r.total)}</span><span>1</span></p>
          <p class="receipt-line"><span>${esc(r.start)}</span><span>${esc(r.startValue)}</span></p>
          <div class="receipt-rule"></div>
          <p class="receipt-center">${links.email}</p>
          <p class="receipt-center">${esc(r.thanks)}</p>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderPage(c, lang) {
  return intro(c) + show(c, lang) + bos(c) + blog(c, lang) + experience(c) + skills(c) + contact(c, lang);
}

export function renderFooter(c) {
  return `<div class="wrap foot-row"><p>${esc(c.footer.built)}</p><p><a ${ext(links.source)}>${esc(c.footer.source)}</a></p></div>`;
}
