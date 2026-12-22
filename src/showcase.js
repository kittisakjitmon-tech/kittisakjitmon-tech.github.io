import { projects, shotUrl } from './work.js';

// Joins the page text to the screenshot wall: the project in the middle of the
// screen decides what the wall shows, and the buttons walk through its pictures.
export function createShowcase({ lang, enabled }) {
  let on = enabled; // false: no wall, every project shows its own pictures
  let wall = null;
  let root = null;
  let current = { p: 0, s: 0 };
  let language = lang;
  let observer = null;
  let aim = 0; // the project being read; the wall may still be flipping towards it

  function caption() {
    if (!root) return;
    const { p, s } = current;
    const text = projects[p][language];
    root.querySelector('[data-cap]').textContent = text.captions[s];
    root.querySelector('[data-cap-name]').textContent = text.name;
    root.querySelector('[data-lamps]').innerHTML = projects[p].shots.map((_, i) => `<i${i === s ? ' class="is-on"' : ''}></i>`).join('');
    root.querySelector('[data-sample]').hidden = !projects[p].sample;
    root.querySelectorAll('[data-turn]').forEach((b) => { b.disabled = projects[p].shots.length < 2; });
    const stage = root.querySelector('.wall');
    stage.setAttribute('aria-label', `${text.name}: ${text.captions[s]}`);
  }

  function light() {
    root.querySelectorAll('[data-beat]').forEach((el) => el.classList.toggle('is-on', Number(el.dataset.beat) === aim));
  }

  function mount(nextRoot, nextLang) {
    root = nextRoot;
    language = nextLang;
    root.classList.toggle('is-live', on);
    caption();
    light();
    root.querySelectorAll('[data-turn]').forEach((b) => b.addEventListener('click', () => wall && wall.turn(Number(b.dataset.turn))));
    watch();
  }

  // A thin line across the screen: whichever project crosses it is on. When the
  // sign sits above the text (narrow screens) the line has to be further down.
  const stacked = window.matchMedia('(max-width: 899px)');
  stacked.addEventListener('change', () => root && watch());

  function watch() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const p = Number(e.target.dataset.beat);
          if (p === aim) continue;
          aim = p;
          light();
          if (wall) wall.go(p, 0);
          else { current = { p, s: 0 }; caption(); }
        }
      },
      { rootMargin: stacked.matches ? '-76% 0px -23% 0px' : '-58% 0px -41% 0px' },
    );
    root.querySelectorAll('[data-beat]').forEach((el) => observer.observe(el));
  }

  async function start(host) {
    const { createFlipWall } = await import('./board/flipwall.js');
    const list = projects.map((p) => ({ name: p.sign, shots: p.shots.map(shotUrl) }));
    wall = createFlipWall(host, {
      projects: list,
      onShow: (p, s) => { current = { p, s }; caption(); },
      onError: stop,
    });
    wall.go(aim, 0);
  }

  function stop() {
    if (wall) wall.destroy();
    wall = null;
    on = false;
    if (root) root.classList.remove('is-live');
  }

  return { mount, start, stop };
}
