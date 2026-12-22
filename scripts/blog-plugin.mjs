// Turns src/blog/posts.js into real pages: /blog/ and /blog/<slug>/.
// Each page holds both languages and shows the one the visitor picked, so the
// text is in the HTML for search engines and for readers without JavaScript.
// The pages are written to blog/ (gitignored) and built by Vite as extra inputs.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE = 'https://kittisakjitmon-tech.github.io/';
const LANGS = ['th', 'en'];

const esc = (v) => String(v).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const inline = (v) => esc(v).replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
const both = (fn) => LANGS.map((l) => `<div class="l" data-l="${l}" lang="${l}">${fn(l)}</div>`).join('\n');
const span = (fn) => LANGS.map((l) => `<span class="l" data-l="${l}" lang="${l}">${fn(l)}</span>`).join('');
const day = (iso, l) => new Intl.DateTimeFormat(l === 'th' ? 'th-TH' : 'en-GB', { dateStyle: 'long', timeZone: 'Asia/Bangkok' }).format(new Date(`${iso}T12:00:00+07:00`));

// Thai has no spaces between words, so length is counted in letters.
function minutes(post, l) {
  const text = post[l].body.filter(([k]) => k !== 'shot').map(([, t]) => [].concat(t).join(' ')).join(' ');
  return Math.max(1, Math.round(l === 'th' ? text.length / 900 : text.split(/\s+/).length / 220));
}

function block([kind, value, caption], alt) {
  if (kind === 'h') return `<h2>${esc(value)}</h2>`;
  if (kind === 'ul') return `<ul>${value.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;
  if (kind === 'shot') return `<figure><img src="/shots/${value}.webp" width="1440" height="900" loading="lazy" decoding="async" alt="${esc(alt)}: ${esc(caption)}" /><figcaption>${esc(caption)}</figcaption></figure>`;
  return `<p>${inline(value)}</p>`;
}

export async function writeBlog(root) {
  // A changing query keeps the dev server from reusing an older copy of the text.
  const load = (file) => import(`${pathToFileURL(resolve(root, file)).href}?t=${Date.now()}`);
  const [{ posts }, { cover }, { content, links }] = await Promise.all([load('src/blog/posts.js'), load('src/blog/covers.js'), load('src/content.js')]);
  const shell = readFileSync(resolve(root, 'index.html'), 'utf8');
  const boot = shell.match(/<script>[\s\S]*?<\/script>/)[0]; // theme and language before first paint
  const tools = shell.match(/<div class="top-tools">[\s\S]*?<\/header>/)[0];

  const page = ({ up, path, title, desc, image, ld, main }) => `<!doctype html>
<html lang="th">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title.th)}</title>
    <meta name="description" content="${esc(desc.th)}" />
    <meta name="theme-color" content="#15171a" />
    <meta property="og:type" content="${ld['@type'] === 'BlogPosting' ? 'article' : 'website'}" />
    <meta property="og:title" content="${esc(title.th)}" />
    <meta property="og:description" content="${esc(desc.th)}" />
    <meta property="og:image" content="${SITE}${image}" />
    <meta property="og:url" content="${SITE}${path}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="canonical" href="${SITE}${path}" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    ${boot}
    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
  </head>
  <body data-title-th="${esc(title.th)}" data-title-en="${esc(title.en)}">
    <a class="skip" href="#main">ข้ามไปที่เนื้อหา</a>
    <header class="top">
      <div class="wrap top-row">
        <a class="brand" href="${up}">Kittisak Jitmon</a>
        <nav class="top-nav" aria-label="Sections">
          ${['work', 'blog', 'experience', 'skills', 'contact'].map((k) => `<a href="${k === 'blog' ? `${up}blog/` : `${up}#${k}`}" data-nav="${k}"${k === 'blog' ? ' class="is-here"' : ''}>${content.th.nav[k]}</a>`).join('\n          ')}
        </nav>
        ${tools}
    <main id="main">${main}
    </main>
    <footer class="foot"><div class="wrap foot-row"><p>${span((l) => esc(content[l].footer.built))}</p><p><a href="${links.source}" target="_blank" rel="noopener">${span((l) => esc(content[l].footer.source))}</a></p></div></footer>
    <script type="module" src="/src/blog/page.js"></script>
  </body>
</html>
`;

  const card = (post, up, mod = '') => `
        <a class="post${mod ? ` post--${mod}` : ''}" href="${up}blog/${post.slug}/">
          ${both((l) => `${cover(post.slug, l, '/')}<span class="post-title">${esc(post[l].title)}</span><span class="post-desc">${esc(post[l].desc)}</span>`)}
        </a>`;

  const person = { '@type': 'Person', name: 'Kittisak Jitmon', url: SITE };
  const out = resolve(root, 'blog');
  // Drop pages of posts that are gone, and leave the rest in place: the dev
  // server and a build may both be reading this folder.
  const keep = new Set(['index.html', ...posts.map((p) => p.slug)]);
  if (existsSync(out)) for (const name of readdirSync(out)) if (!keep.has(name)) rmSync(resolve(out, name), { recursive: true, force: true });
  const inputs = {};
  const write = (name, dir, html) => {
    mkdirSync(resolve(out, dir), { recursive: true });
    const file = resolve(out, dir, 'index.html');
    if (!existsSync(file) || readFileSync(file, 'utf8') !== html) writeFileSync(file, html);
    inputs[name] = file;
  };

  const b = (l) => content[l].blog;
  write('blog', '', page({
    up: '../',
    path: 'blog/',
    title: { th: b('th').pageTitle, en: b('en').pageTitle },
    desc: { th: b('th').pageDesc, en: b('en').pageDesc },
    image: 'og.png',
    ld: { '@context': 'https://schema.org', '@type': 'Blog', name: b('th').pageTitle, url: `${SITE}blog/`, author: person, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.th.title, url: `${SITE}blog/${p.slug}/`, datePublished: p.date })) },
    main: `
      <div class="blog-board" data-blog-board aria-hidden="true"></div>
      <section class="band band--dots blog-list">
        <div class="wrap">
          ${both((l) => `<h1 class="blog-title">${esc(b(l).title)}</h1><p class="lead">${esc(b(l).lead)}</p>`)}
          <div class="posts posts--all">${posts.map((p, i) => card(p, '../', i ? '' : 'big')).join('')}
          </div>
        </div>
      </section>`,
  }));

  posts.forEach((post, i) => {
    const path = `blog/${post.slug}/`;
    const next = [posts[(i + 1) % posts.length], posts[(i + 2) % posts.length]];
    const image = existsSync(resolve(root, `public/og/${post.slug}.jpg`)) ? `og/${post.slug}.jpg` : 'og.png';
    write(`blog-${post.slug}`, post.slug, page({
      up: '../../',
      path,
      title: { th: `${post.th.title} | Kittisak Jitmon`, en: `${post.en.title} | Kittisak Jitmon` },
      desc: { th: post.th.desc, en: post.en.desc },
      image,
      ld: {
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.th.title, alternativeHeadline: post.en.title,
        description: post.th.desc, image: SITE + image, datePublished: post.date, inLanguage: ['th', 'en'], author: person,
        mainEntityOfPage: SITE + path,
      },
      main: `
      <article class="article">
        <div class="article-top"><div class="wrap article-head">
          <div class="article-title">
            <p class="crumb"><a href="../">${span((l) => esc(b(l).back))}</a></p>
            ${both((l) => `<h1>${esc(post[l].title)}</h1>
            <p class="article-meta"><time datetime="${post.date}">${day(post.date, l)}</time><span>${esc(b(l).minutes(minutes(post, l)))}</span></p>`)}
          </div>
          <div class="article-cover">${both((l) => cover(post.slug, l, '/'))}</div>
        </div></div>
        <div class="wrap article-body">
          ${both((l) => `
          ${post[l].body.map((x) => block(x, post[l].title)).join('\n          ')}
          ${post.sample ? `<p class="article-note">${esc(b(l).sampleNote)}</p>` : ''}`)}
        </div>
      </article>
      <section class="band band--surface"><div class="wrap">
        <h2>${span((l) => esc(b(l).next))}</h2>
        <div class="posts posts--next">${next.map((p) => card(p, '../../')).join('')}
        </div>
      </div></section>`,
    }));
  });

  const urls = ['', 'blog/', ...posts.map((p) => `blog/${p.slug}/`)];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return { inputs, sitemap };
}

export function blogPages() {
  let made;
  let root;
  return {
    name: 'blog-pages',
    async config(config) {
      root = resolve(config.root || '.');
      made = await writeBlog(root);
      return { build: { rollupOptions: { input: { main: resolve(root, 'index.html'), ...made.inputs } } } };
    },
    configureServer(server) {
      const sources = ['src/blog/posts.js', 'src/blog/covers.js', 'src/content.js'].map((f) => resolve(root, f));
      server.watcher.on('change', async (file) => {
        if (!sources.includes(file)) return;
        await writeBlog(root);
        server.ws.send({ type: 'full-reload' });
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: made.sitemap });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n` });
    },
  };
}
