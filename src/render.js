import { links } from './content.js';

const esc = (value) =>
  String(value).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

const ext = (href) => `href="${esc(href)}" target="_blank" rel="noopener"`;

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
        <p class="lead" data-rise>${esc(h.lead)}</p>
        <p class="lead lead--quiet" data-rise>${esc(h.now)}</p>
        <div class="actions" data-rise>
          <a class="btn" href="mailto:${links.email}">${esc(h.email)}</a>
          <a class="btn btn--line" href="${links.resumeEn}" download>${esc(h.resumeEn)}</a>
          <a class="btn btn--line" href="${links.resumeTh}" download>${esc(h.resumeTh)}</a>
        </div>
      </div>
      <aside class="intro-side" data-rise>
        <img class="portrait" src="kittisak.jpg" width="720" height="720" alt="${esc(h.photoAlt)}" />
        <dl class="facts">
          ${h.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
      </aside>
    </div>
  </section>`;
}

function bos(c) {
  const b = c.bos;
  return `
  <section id="work" class="band band--surface">
    <div class="wrap">
      <h2>${esc(b.title)}</h2>
      <div class="split">
        <p class="lead">${esc(b.intro)}</p>
        <dl class="facts facts--wide">
          ${b.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
      </div>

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
      <dl class="rows">
        ${b.built.map(([k, v]) => `<div class="row"><dt class="row-key row-key--strong">${esc(k)}</dt><dd class="row-body">${esc(v)}</dd></div>`).join('')}
      </dl>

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

function more(c) {
  const m = c.more;
  return `
  <section id="more" class="band">
    <div class="wrap">
      <h2>${esc(m.title)}</h2>
      <div class="rows">
        ${m.projects
          .map(
            (p) => `
        <article class="row">
          <div class="row-key">
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.kind)}</p>
          </div>
          <div class="row-body">
            <p>${esc(p.text)}</p>
            <p class="quiet">${esc(m.stackLabel)}: ${esc(p.stack)}</p>
            <ul class="inline-links">
              ${p.links.map(([label, href]) => `<li><a ${ext(href)}>${esc(label)}</a></li>`).join('')}
            </ul>
          </div>
        </article>`,
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

function experience(c) {
  const e = c.experience;
  const job = (j) => `
        <li class="row">
          <p class="row-key">${esc(j.years)}</p>
          <div class="row-body">
            <h3>${esc(j.role)}</h3>
            <p class="quiet">${esc(j.org)}</p>
            ${j.text ? `<p>${esc(j.text)}</p>` : ''}
          </div>
        </li>`;
  return `
  <section id="experience" class="band band--surface">
    <div class="wrap">
      <h2>${esc(e.title)}</h2>
      <ol class="rows">${e.jobs.map(job).join('')}</ol>
      <h3 class="sub">${esc(e.eduTitle)}</h3>
      <ol class="rows">${job(e.edu)}</ol>
    </div>
  </section>`;
}

function skills(c) {
  const s = c.skills;
  return `
  <section id="skills" class="band">
    <div class="wrap">
      <h2>${esc(s.title)}</h2>
      <dl class="rows">
        ${s.groups.map(([k, v]) => `<div class="row"><dt class="row-key row-key--strong">${esc(k)}</dt><dd class="row-body">${esc(v)}</dd></div>`).join('')}
      </dl>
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
  return intro(c) + bos(c) + more(c) + experience(c) + skills(c) + contact(c, lang);
}

export function renderFooter(c) {
  return `<div class="wrap foot-row"><p>${esc(c.footer.built)}</p><p><a ${ext(links.source)}>${esc(c.footer.source)}</a></p></div>`;
}
