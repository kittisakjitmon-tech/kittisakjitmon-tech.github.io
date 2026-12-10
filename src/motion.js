import { animate, createTimeline, stagger, steps, utils } from 'animejs';

// Run fn once, the first time el is on screen.
function whenSeen(el, fn, threshold, disposers) {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { threshold },
  );
  io.observe(el);
  disposers.push(() => io.disconnect());
}

const money = (value) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function initMotion(root, c, { reduced, first }) {
  const disposers = [];
  const track = (anim) => {
    disposers.push(() => anim.pause());
    return anim;
  };

  // ---- copy email (works with or without motion)
  root.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    let timer = 0;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = btn.dataset.copied;
        clearTimeout(timer);
        timer = setTimeout(() => { btn.textContent = label; }, 2000);
      } catch {
        window.location.href = `mailto:${btn.dataset.copy}`;
      }
    });
  });

  // ---- release pipeline
  const pipe = root.querySelector('[data-pipe]');
  const steps5 = [...pipe.querySelectorAll('.pipe-steps li')];
  const labels = steps5.map((li) => li.querySelector('.pipe-label').textContent);
  const runBtn = pipe.querySelector('[data-pipe-run]');
  const status = pipe.querySelector('.pipe-status');
  let running = false;

  function runPipeline() {
    if (running) return;
    if (reduced) {
      steps5.forEach((li) => { li.dataset.state = 'done'; });
      status.textContent = c.bos.pipeDone;
      return;
    }
    running = true;
    runBtn.disabled = true;
    runBtn.textContent = c.bos.pipeRunning;
    steps5.forEach((li) => { li.dataset.state = 'idle'; });
    const axis = window.matchMedia('(max-width: 760px)').matches ? 'scaleY' : 'scaleX';
    const tl = track(
      createTimeline({
        onComplete: () => {
          running = false;
          runBtn.disabled = false;
          runBtn.textContent = c.bos.pipeAgain;
          status.textContent = c.bos.pipeDone;
          pipe.querySelectorAll('.seg b').forEach((b) => { b.style.transform = ''; });
        },
      }),
    );
    steps5.forEach((li, i) => {
      const at = 200 + i * 1050;
      tl.call(() => {
        li.dataset.state = 'running';
        status.textContent = c.bos.pipeStep(i + 1, steps5.length, labels[i]);
      }, at);
      tl.call(() => { li.dataset.state = 'done'; }, at + 760);
      const seg = li.querySelector('.seg b');
      if (seg) tl.add(seg, { [axis]: [0, 1], duration: 290, ease: 'inOutQuad' }, at + 760);
    });
  }
  runBtn.addEventListener('click', runPipeline);

  if (reduced) return () => disposers.forEach((d) => d());

  // ---- one page-load sequence: the name rises, then the rest settles in
  if (first) {
    const chars = root.querySelectorAll('.name .ch');
    const rise = root.querySelectorAll('.intro [data-rise]');
    utils.set(chars, { translateY: '110%' });
    utils.set(rise, { opacity: 0, translateY: 14 });
    track(animate(chars, { translateY: '0%', duration: 950, delay: stagger(30, { start: 650 }), ease: 'outExpo' }));
    track(animate(rise, { opacity: 1, translateY: 0, duration: 720, delay: stagger(95, { start: 1150 }), ease: 'outCubic' }));
  }

  // ---- groups of cards and chips arrive one after another
  root.querySelectorAll('[data-stagger]').forEach((group) => {
    const items = [...group.children];
    utils.set(items, { opacity: 0, translateY: 26 });
    whenSeen(
      group,
      () => {
        track(
          animate(items, {
            opacity: 1,
            translateY: 0,
            duration: 720,
            delay: stagger(75),
            ease: 'outCubic',
            // Hand the transform back to CSS so the hover lift still works.
            onComplete: () => items.forEach((el) => { el.style.transform = ''; el.style.opacity = ''; }),
          }),
        );
      },
      0.12,
      disposers,
    );
  });

  root.querySelectorAll('.tl-item').forEach((item) => {
    const parts = item.querySelectorAll('.tl-when, .tl-body');
    utils.set(parts, { opacity: 0, translateX: -18 });
    whenSeen(
      item,
      () => { track(animate(parts, { opacity: 1, translateX: 0, duration: 680, delay: stagger(90), ease: 'outCubic' })); },
      0.35,
      disposers,
    );
  });

  // ---- BOS illustration: tanks fill, bars grow, the POS rings up a sale
  const mock = root.querySelector('[data-mock]');
  const liquids = mock.querySelectorAll('.tank-glass i');
  const bars = mock.querySelectorAll('.bars i');
  const alerts = mock.querySelectorAll('.dash-alerts li');
  const total = mock.querySelector('[data-pos-total]');
  const posStatus = mock.querySelector('[data-pos-status]');
  const posLabel = posStatus.querySelector('span');
  const win = mock.querySelector('.win');
  const pos = mock.querySelector('.pos');
  utils.set(liquids, { scaleY: 0 });
  utils.set(bars, { scaleY: 0 });
  utils.set(alerts, { opacity: 0, translateX: -14 });
  utils.set(win, { opacity: 0, translateY: 40 });
  utils.set(pos, { opacity: 0, translateY: 70 });
  total.textContent = money(0);

  let posTimer = 0;
  disposers.push(() => clearTimeout(posTimer));
  function setPos(state, next, wait) {
    posStatus.dataset.state = state;
    posLabel.textContent = posStatus.dataset[state];
    posTimer = setTimeout(next, wait);
  }
  // Offline first: sales queue up, then sync when the connection is back.
  const goOffline = () => setPos('offline', goSync, 2600);
  const goSync = () => setPos('sync', goOk, 1300);
  const goOk = () => setPos('ok', goOffline, 3200);

  whenSeen(
    mock,
    () => {
      track(animate(win, { opacity: 1, translateY: 0, duration: 900, ease: 'outExpo' }));
      track(animate(pos, { opacity: 1, translateY: 0, duration: 1000, delay: 220, ease: 'outExpo' }));
      track(animate(alerts, { opacity: 1, translateX: 0, duration: 520, delay: stagger(130, { start: 500 }), ease: 'outCubic' }));
      track(animate(liquids, { scaleY: 1, duration: 1500, delay: stagger(140, { start: 600 }), ease: 'outBack' }));
      track(animate(bars, { scaleY: 1, duration: 800, delay: stagger(45, { start: 700 }), ease: 'outCubic' }));
      const counter = { value: 0 };
      track(
        animate(counter, {
          value: 1250,
          duration: 2600,
          delay: 900,
          ease: 'outCubic',
          onUpdate: () => { total.textContent = money(counter.value); },
        }),
      );
      goOffline();
    },
    0.3,
    disposers,
  );

  // ---- totalizer wheels roll to their numbers
  const meters = root.querySelector('[data-meters]');
  const strips = meters.querySelectorAll('.wheel-strip');
  utils.set(strips, { translateY: '0em' });
  whenSeen(
    meters,
    () => {
      track(
        animate(strips, {
          translateY: (el) => `-${(10 + Number(el.dataset.digit)) * 1.5}em`,
          duration: 2300,
          delay: stagger(70),
          ease: 'inOutQuart',
        }),
      );
    },
    0.6,
    disposers,
  );

  // ---- architecture diagram assembles top to bottom
  const arch = root.querySelector('[data-arch]');
  const archRows = [...arch.querySelectorAll('.arch-row')];
  const archLinks = [...arch.querySelectorAll('.arch-link')];
  utils.set(arch.querySelectorAll('.node'), { opacity: 0, translateY: 16 });
  utils.set(arch.querySelectorAll('.arch-link i'), { scaleY: 0 });
  whenSeen(
    arch,
    () => {
      const tl = track(createTimeline({ defaults: { ease: 'outCubic' } }));
      archRows.forEach((row, i) => {
        tl.add(row.querySelectorAll('.node'), { opacity: 1, translateY: 0, duration: 560, delay: stagger(110) }, i * 420);
        if (archLinks[i]) {
          tl.add(archLinks[i].querySelectorAll('i'), { scaleY: 1, duration: 320, ease: 'inOutQuad' }, i * 420 + 260);
        }
      });
    },
    0.25,
    disposers,
  );

  // ---- pipeline runs once by itself, then on request
  steps5.forEach((li) => { li.dataset.state = 'idle'; });
  runBtn.textContent = c.bos.pipeRun;
  status.textContent = c.bos.pipeIdle;
  whenSeen(pipe, runPipeline, 0.55, disposers);

  // ---- the receipt prints out of its slot in printer steps
  const slot = root.querySelector('[data-receipt]');
  const receipt = slot.querySelector('.receipt');
  utils.set(receipt, { translateY: '-102%' });
  whenSeen(
    slot,
    () => {
      track(animate(receipt, { translateY: '0%', duration: 2600, ease: steps(36) }));
    },
    0.3,
    disposers,
  );

  return () => disposers.forEach((d) => d());
}
