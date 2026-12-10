import * as THREE from 'three';
import { eases } from 'animejs';
import { GLYPHS, layoutText } from './font5x7.js';

// A flip-dot sign: thousands of two-sided discs (yellow face, black back)
// drawn as one InstancedMesh. Each disc flips on its diagonal, like the real thing.
//
// Two modes:
//   board  - cycles through centred messages (the hero sign)
//   ticker - one line of text scrolling right to left (the thin strip)

const FOV = 16;
const FLIP_MS = 460;
const HOLD_MS = 4800;
const TICK_MS = 85;
const TICK_FLIP_MS = 170;
const AXIS = new THREE.Vector3(1, 1, 0).normalize();
const snap = eases.outBack(1.9); // overshoot gives the mechanical "clack"

const SWEEPS = [
  (c) => c * 9,
  (c, r, cols, rows) => Math.hypot(c - cols / 2, (r - rows / 2) * 1.6) * 15,
  (c, r) => (c + r * 2) * 7,
  (c, r, cols) => (cols - c) * 9,
];

// Text as a list of 7-dot columns, with one blank column between glyphs.
function textToColumns(text) {
  const columns = [];
  for (const ch of text) {
    const glyph = GLYPHS[ch] || GLYPHS[' '];
    for (let x = 0; x < 5; x++) {
      const col = new Uint8Array(7);
      for (let y = 0; y < 7; y++) col[y] = glyph[y][x] === '#' ? 1 : 0;
      columns.push(col);
    }
    columns.push(new Uint8Array(7));
  }
  return columns;
}

export function createFlipBoard(host, { mode = 'board', messages = [], text = '', reduced = false, scrollTilt = false }) {
  const ticker = mode === 'ticker';
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x15171a, 1);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 4000);
  const rig = new THREE.Group();
  scene.add(rig);
  scene.add(new THREE.AmbientLight(0xffffff, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-0.6, 0.9, 1.1);
  scene.add(key);

  const disc = new THREE.CylinderGeometry(0.43, 0.43, 0.07, 28, 1);
  disc.rotateX(Math.PI / 2); // top cap now faces the camera
  const materials = [
    new THREE.MeshStandardMaterial({ color: 0x3a3206, roughness: 0.7 }), // rim
    new THREE.MeshStandardMaterial({ color: 0xf5c812, roughness: 0.6, emissive: 0xf5c812, emissiveIntensity: 0.16 }), // face
    new THREE.MeshStandardMaterial({ color: 0x08090a, roughness: 0.42 }), // back
  ];

  let cols = 0;
  let rows = 0;
  let mesh = null;
  let v, from, to, t0, active, pokeUntil, msg;
  const activeList = [];
  const poked = [];
  let dirty = true;
  let current = 0;
  let sweep = 0;
  let lastShow = 0;
  let started = false;

  const strip = ticker ? textToColumns(text) : null;
  let offset = 0;
  let lastTick = 0;

  const m4 = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);

  function place(i) {
    pos.set((i % cols) - (cols - 1) / 2, (rows - 1) / 2 - ((i / cols) | 0), 0);
    quat.setFromAxisAngle(AXIS, (1 - v[i]) * Math.PI);
    m4.compose(pos, quat, one);
    mesh.setMatrixAt(i, m4);
  }

  function setTarget(i, value, at) {
    if (to[i] === value && (active[i] || v[i] === value)) return;
    from[i] = v[i];
    to[i] = value;
    t0[i] = at;
    if (!active[i]) { active[i] = 1; activeList.push(i); }
  }

  function settle() {
    activeList.length = 0;
    poked.length = 0;
    active.fill(0);
    pokeUntil.fill(0);
    for (let i = 0; i < msg.length; i++) { v[i] = to[i] = msg[i]; place(i); }
    mesh.instanceMatrix.needsUpdate = true;
    dirty = true;
  }

  function show(index, now, instant) {
    const grid = layoutText(messages[index], cols, rows);
    if (!grid) return;
    msg = grid;
    current = index;
    lastShow = now;
    if (instant) { settle(); return; }
    const delayOf = SWEEPS[sweep++ % SWEEPS.length];
    for (let i = 0; i < msg.length; i++) {
      const c = i % cols;
      const r = (i / cols) | 0;
      setTarget(i, msg[i], now + delayOf(c, r, cols, rows) + Math.random() * 110);
    }
  }

  // Ticker: copy the window [offset, offset + cols) of the text strip onto rows 1-7.
  function tick(now, instant) {
    for (let c = 0; c < cols; c++) {
      const column = strip[(c + offset) % strip.length];
      for (let y = 0; y < 7; y++) {
        const i = (y + 1) * cols + c;
        if (msg[i] === column[y]) continue;
        msg[i] = column[y];
        if (!instant && !pokeUntil[i]) setTarget(i, column[y], now);
      }
    }
    if (instant) settle();
  }

  function build() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    let nextCols;
    let nextRows;
    let dist;
    if (ticker) {
      nextRows = 9;
      const visH = nextRows + 1.4;
      nextCols = Math.max(12, Math.floor(visH * aspect - 0.5));
      dist = visH / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    } else {
      nextCols = w >= 900 ? 122 : 57;
      const visW = nextCols + 3;
      nextRows = Math.max(9, Math.min(64, Math.floor(visW / aspect - 2.5)));
      dist = visW / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * aspect);
    }
    camera.aspect = aspect;
    camera.position.set(0, 0, dist);
    camera.near = dist * 0.4;
    camera.far = dist * 2.5;
    camera.updateProjectionMatrix();
    dirty = true;

    if (nextCols === cols && nextRows === rows) return;
    cols = nextCols;
    rows = nextRows;
    const n = cols * rows;
    if (mesh) { rig.remove(mesh); mesh.dispose(); }
    mesh = new THREE.InstancedMesh(disc, materials, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    rig.add(mesh);
    v = new Float32Array(n);
    from = new Float32Array(n);
    to = new Float32Array(n);
    t0 = new Float64Array(n);
    active = new Uint8Array(n);
    pokeUntil = new Float64Array(n);
    msg = new Uint8Array(n);
    activeList.length = 0;
    poked.length = 0;
    for (let i = 0; i < n; i++) place(i);
    mesh.instanceMatrix.needsUpdate = true;
    if (!started) return;
    if (ticker) tick(performance.now(), true);
    else show(current, performance.now(), true);
  }

  // ---- pointer: brush flips dots under the cursor, a click sends a ripple
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const inverse = new THREE.Matrix4();
  const tilt = { x: 0, y: 0, tx: 0, ty: 0, lean: 0 };
  let last = null;

  function locate(e) {
    const box = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    rig.updateMatrixWorld();
    inverse.copy(rig.matrixWorld).invert();
    ray.ray.applyMatrix4(inverse);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    return { c: hit.x + (cols - 1) / 2, r: (rows - 1) / 2 - hit.y };
  }

  function poke(c, r, at, hold) {
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    const i = r * cols + c;
    setTarget(i, 1 - msg[i], at);
    if (!pokeUntil[i]) poked.push(i);
    pokeUntil[i] = at + hold;
  }

  function brush(c, r, now) {
    const radius = ticker ? 1.2 : cols > 100 ? 2.3 : 1.6;
    const reach = Math.ceil(radius);
    const cc = Math.round(c);
    const cr = Math.round(r);
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        if (Math.hypot(cc + dx - c, cr + dy - r) <= radius) poke(cc + dx, cr + dy, now, 520);
      }
    }
  }

  function onMove(e) {
    if (!started) return;
    const at = locate(e);
    if (!at) return;
    const now = performance.now();
    if (!reduced && !ticker) { tilt.tx = -ndc.y * 0.03; tilt.ty = ndc.x * 0.045; }
    if (last) {
      const span = Math.min(60, Math.ceil(Math.hypot(at.c - last.c, at.r - last.r)));
      for (let k = 1; k <= span; k++) {
        brush(last.c + ((at.c - last.c) * k) / span, last.r + ((at.r - last.r) * k) / span, now);
      }
    } else {
      brush(at.c, at.r, now);
    }
    last = at;
  }

  function onLeave() {
    last = null;
    tilt.tx = 0;
    tilt.ty = 0;
  }

  function onDown(e) {
    if (!started) return;
    const at = locate(e);
    if (!at) return;
    const now = performance.now();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        poke(c, r, now + Math.hypot(c - at.c, (r - at.r) * 1.15) * 15, 300);
      }
    }
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', onLeave);
  canvas.addEventListener('pointerdown', onDown);

  // ---- loop
  const duration = reduced ? 1 : ticker ? TICK_FLIP_MS : FLIP_MS;
  let raf = 0;
  let onScreen = true;

  function frame(now) {
    raf = 0;
    if (!mesh) { schedule(); return; }

    if (!started) {
      started = true;
      lastTick = now;
      if (ticker) tick(now, reduced);
      else show(0, now, reduced);
    } else if (ticker) {
      if (!reduced && now - lastTick > TICK_MS) {
        lastTick = now;
        offset = (offset + 1) % strip.length;
        tick(now, false);
      }
    } else if (!reduced && now - lastShow > HOLD_MS) {
      show((current + 1) % messages.length, now, false);
    }

    for (let k = poked.length - 1; k >= 0; k--) {
      const i = poked[k];
      if (now >= pokeUntil[i]) {
        pokeUntil[i] = 0;
        setTarget(i, msg[i], now);
        poked[k] = poked[poked.length - 1];
        poked.pop();
      }
    }

    let moved = false;
    for (let k = activeList.length - 1; k >= 0; k--) {
      const i = activeList[k];
      const t = (now - t0[i]) / duration;
      if (t <= 0) continue;
      if (t >= 1) {
        v[i] = to[i];
        active[i] = 0;
        activeList[k] = activeList[activeList.length - 1];
        activeList.pop();
      } else {
        v[i] = from[i] + (to[i] - from[i]) * snap(t);
      }
      place(i);
      moved = true;
    }
    if (moved) mesh.instanceMatrix.needsUpdate = true;

    // The sign leans back as the page scrolls away from it.
    const lean = scrollTilt && !reduced ? -Math.min(1, Math.max(0, window.scrollY / host.clientHeight)) * 0.62 : 0;
    const dx = tilt.tx - tilt.x;
    const dy = tilt.ty - tilt.y;
    if (Math.abs(dx) > 1e-4 || Math.abs(dy) > 1e-4 || lean !== tilt.lean) {
      tilt.x += dx * 0.08;
      tilt.y += dy * 0.08;
      tilt.lean = lean;
      rig.rotation.set(tilt.x + lean, tilt.y, 0);
      rig.position.z = lean * rows * 0.5;
      dirty = true;
    }

    if (moved || dirty) {
      renderer.render(scene, camera);
      dirty = false;
    }
    schedule();
  }

  function schedule() {
    if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(host);
  const onVisibility = () => schedule();
  document.addEventListener('visibilitychange', onVisibility);

  let resizeRaf = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(build);
  });
  ro.observe(host);

  build();
  schedule();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.remove();
      disc.dispose();
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
