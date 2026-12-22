import * as THREE from 'three';
import { eases } from 'animejs';
import { layoutText } from './font5x7.js';

// A roadside sign that shows screenshots instead of prices. The picture area is
// a wall of two-sided square tiles: one screenshot on the fronts, the next one
// on the backs. Tiles turn on their diagonal, like the discs of the flip-dot
// board, so at rest the wall is a plain, readable screenshot.
//
// Under the picture, a strip of flip dots spells the project name.
//
//   go(project, shot, from)   flip to a screenshot; from = {c, r} sends a ripple
//   turn(step, from)          next or previous screenshot of the same project

const FOV = 20;
const FLIP_MS = 560;
const DOT_MS = 420;
const STRIP_ROWS = 9;
const STRIP_COLS = 78;
const MARGIN = 0.75; // sign frame around the picture, in tiles
const KEEP = 7; // textures kept on the GPU
const snap = eases.outBack(1.35);
const dotSnap = eases.outBack(1.9);

const ROTATE = /* glsl */ `
  const vec3 K = vec3(0.70710678, 0.70710678, 0.0);
  vec3 turn(vec3 p, float a) {
    float c = cos(a), s = sin(a);
    return p * c + cross(K, p) * s + K * dot(K, p) * (1.0 - c);
  }`;

const TILE_VERT = /* glsl */ `
  attribute float aV;
  attribute vec2 aCell;
  uniform vec2 uGrid;
  varying vec2 vFront;
  varying vec2 vBack;
  varying float vSide;
  varying float vShade;
  varying float vMid;
  ${ROTATE}
  void main() {
    float a = aV * 3.14159265;
    float mid = abs(sin(a));
    vMid = mid;
    vec2 cell = vec2(aCell.x, uGrid.y - 1.0 - aCell.y);
    // Half a turn about the diagonal swaps x and y, so the back is stored swapped.
    vFront = (cell + position.xy + 0.5) / uGrid;
    vBack = (cell + position.yx + 0.5) / uGrid;
    vSide = normal.z;
    vShade = 0.34 + 0.66 * abs(turn(normal, a).z);
    vec3 p = position;
    p.xy *= 1.004 - 0.074 * mid; // seams open only while a tile is turning
    p = turn(p, a);
    p.z += mid * 0.9;
    p.xy += cell - (uGrid - 1.0) * 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;

const TILE_FRAG = /* glsl */ `
  uniform sampler2D uFront;
  uniform sampler2D uBack;
  varying vec2 vFront;
  varying vec2 vBack;
  varying float vSide;
  varying float vShade;
  varying float vMid;
  void main() {
    // Lying flat, neighbours touch: leave the rim out or it shows as a hairline.
    if (abs(vSide) < 0.5 && vMid < 0.01) discard;
    vec3 c = vec3(0.045, 0.036, 0.004);
    if (vSide > 0.5) c = texture2D(uFront, vFront, -0.6).rgb * vShade;
    else if (vSide < -0.5) c = texture2D(uBack, vBack, -0.6).rgb * vShade;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

const DOT_VERT = /* glsl */ `
  attribute float aV;
  attribute vec2 aCell;
  uniform vec2 uGrid;
  varying float vSide;
  varying float vShade;
  ${ROTATE}
  void main() {
    float a = (1.0 - aV) * 3.14159265;
    vSide = normal.z;
    vShade = 0.45 + 0.55 * abs(turn(normal, a).z);
    vec3 p = turn(position, a);
    p.xy += vec2(aCell.x, uGrid.y - 1.0 - aCell.y) - (uGrid - 1.0) * 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;

const DOT_FRAG = /* glsl */ `
  varying float vSide;
  varying float vShade;
  void main() {
    vec3 c = vSide > 0.5 ? vec3(0.913, 0.577, 0.0037) : vSide < -0.5 ? vec3(0.0075, 0.0085, 0.01) : vec3(0.04, 0.03, 0.003);
    gl_FragColor = vec4(c * vShade, 1.0);
    #include <colorspace_fragment>
  }`;

// Flip state for n pieces. Only the ones that are turning are stepped.
function flipField(n, ms, ease) {
  const v = new Float32Array(n);
  const from = new Float32Array(n);
  const to = new Float32Array(n);
  const t0 = new Float64Array(n);
  const active = new Uint8Array(n);
  const list = [];
  return {
    v,
    to,
    get busy() { return list.length > 0; },
    set(i, value, at) {
      if (to[i] === value) return;
      from[i] = v[i];
      to[i] = value;
      t0[i] = at;
      if (!active[i]) { active[i] = 1; list.push(i); }
    },
    jump(i, value) { v[i] = to[i] = from[i] = value; },
    step(now) {
      let moved = false;
      for (let k = list.length - 1; k >= 0; k--) {
        const i = list[k];
        const t = (now - t0[i]) / ms;
        if (t <= 0) continue;
        if (t >= 1) {
          v[i] = to[i];
          active[i] = 0;
          list[k] = list[list.length - 1];
          list.pop();
        } else {
          v[i] = from[i] + (to[i] - from[i]) * ease(t);
        }
        moved = true;
      }
      return moved;
    },
  };
}

function instanced(base, cols, rows, field) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  geo.setAttribute('normal', base.attributes.normal);
  const cells = new Float32Array(cols * rows * 2);
  for (let i = 0; i < cols * rows; i++) { cells[i * 2] = i % cols; cells[i * 2 + 1] = (i / cols) | 0; }
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 2));
  const values = new THREE.InstancedBufferAttribute(field.v, 1);
  values.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aV', values);
  geo.instanceCount = cols * rows;
  return { geo, values };
}

export function createFlipWall(host, { projects, onShow = () => {}, onError = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 2000);
  const rig = new THREE.Group();
  scene.add(rig);
  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-0.7, 0.8, 1);
  scene.add(key);

  const box = new THREE.BoxGeometry(1, 1, 1);
  const tileBase = new THREE.BoxGeometry(1, 1, 0.14);
  const dotBase = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 20, 1).rotateX(Math.PI / 2);
  const yellow = new THREE.MeshLambertMaterial({ color: 0xf5c812 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x0b0c0e });
  const post = new THREE.MeshLambertMaterial({ color: 0x3a3f45 });
  const frame = new THREE.Mesh(box, dark);
  const trim = new THREE.Mesh(box, yellow); // a yellow edge all round, so the sign stands off a dark page
  const posts = [new THREE.Mesh(box, post), new THREE.Mesh(box, post)];
  rig.add(frame, trim, ...posts);

  // Plain sign yellow, for the back of a wall that has nothing else to show.
  const blank = new THREE.DataTexture(new Uint8Array([245, 200, 18, 255]), 1, 1);
  blank.colorSpace = THREE.SRGBColorSpace;
  blank.needsUpdate = true;

  const tileMat = new THREE.ShaderMaterial({
    vertexShader: TILE_VERT,
    fragmentShader: TILE_FRAG,
    uniforms: { uGrid: { value: new THREE.Vector2() }, uFront: { value: blank }, uBack: { value: blank } },
  });
  const dotMat = new THREE.ShaderMaterial({
    vertexShader: DOT_VERT,
    fragmentShader: DOT_FRAG,
    uniforms: { uGrid: { value: new THREE.Vector2(STRIP_COLS, STRIP_ROWS) } },
  });

  const dots = flipField(STRIP_COLS * STRIP_ROWS, DOT_MS, dotSnap);
  const dotPart = instanced(dotBase, STRIP_COLS, STRIP_ROWS, dots);
  const strip = new THREE.Mesh(dotPart.geo, dotMat);
  strip.frustumCulled = false;
  rig.add(strip);

  let cols = 0;
  let rows = 0;
  let tiles = null;
  let tilePart = null;
  let wall = null;
  let pokeUntil = null;
  const poked = [];

  let side = 0; // which face of the tiles is showing: 0 front, 1 back
  let shown = null; // {p, s} on screen
  let wanted = null; // latest request, taken up when the wall is free
  let turning = false;
  let dirty = true;
  let alive = true;

  // ---- textures: loaded on demand, the oldest unused ones are dropped
  const cache = new Map();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  function load(url) {
    if (cache.has(url)) {
      const hit = cache.get(url);
      cache.delete(url);
      cache.set(url, hit);
      return hit.promise;
    }
    const entry = { tex: null, promise: null };
    entry.promise = (async () => {
      const img = new Image();
      img.src = url;
      await img.decode();
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.needsUpdate = true;
      entry.tex = tex;
      return tex;
    })();
    entry.promise.catch(() => cache.delete(url));
    cache.set(url, entry);
    return entry.promise;
  }

  function evict() {
    const used = [tileMat.uniforms.uFront.value, tileMat.uniforms.uBack.value];
    for (const [url, entry] of cache) {
      if (cache.size <= KEEP) break;
      if (!entry.tex || used.includes(entry.tex)) continue;
      entry.tex.dispose();
      cache.delete(url);
    }
  }

  const visible = () => (side ? tileMat.uniforms.uBack : tileMat.uniforms.uFront);
  const hidden = () => (side ? tileMat.uniforms.uFront : tileMat.uniforms.uBack);
  const nextShot = (at) => (at.s + 1) % projects[at.p].shots.length;

  // The hidden face always holds the next screenshot, so brushing over the
  // wall shows a real peek of it.
  async function prime() {
    const at = shown;
    if (projects[at.p].shots.length < 2) { hidden().value = blank; return; }
    try {
      const tex = await load(projects[at.p].shots[nextShot(at)]);
      if (shown === at && !turning) { hidden().value = tex; evict(); }
    } catch { /* the peek is optional */ }
  }

  function spell(name, now, instant) {
    const grid = layoutText([name], STRIP_COLS, STRIP_ROWS) || new Uint8Array(STRIP_COLS * STRIP_ROWS);
    for (let i = 0; i < grid.length; i++) {
      if (instant) dots.jump(i, grid[i]);
      else dots.set(i, grid[i], now + (i % STRIP_COLS) * 7 + Math.random() * 90);
    }
    dotPart.values.needsUpdate = true;
  }

  async function take() {
    if (turning || !wanted || !tiles) return;
    const { p, s, from } = wanted;
    if (shown && shown.p === p && shown.s === s) { wanted = null; return; }
    turning = true;
    let tex;
    try {
      tex = await load(projects[p].shots[s]);
    } catch (err) {
      turning = false;
      wanted = null;
      if (!shown) onError(err);
      return;
    }
    if (!alive) return;
    // A newer request may have come in while this one was loading.
    if (wanted && (wanted.p !== p || wanted.s !== s)) { turning = false; take(); return; }
    wanted = null;

    const now = performance.now();
    const before = shown;
    shown = { p, s };
    for (const i of poked) pokeUntil[i] = 0;
    poked.length = 0;

    hidden().value = tex;
    if (!before || before.p !== p) spell(projects[p].name, now + 120, false);
    tilt.base = (p % 2 ? 1 : -1) * 0.17;
    const down = !before || p > before.p || (p === before.p && s > before.s);
    side = 1 - side;
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols;
      const r = (i / cols) | 0;
      let wait;
      if (from) wait = Math.hypot(c - from.c, r - from.r) * 17;
      else if (before && before.p === p) wait = (down ? c + r * 0.4 : cols - c + r * 0.4) * 15;
      else wait = (down ? rows - r : r) * 19 + Math.abs(c - cols / 2) * 5;
      tiles.set(i, side, now + wait + Math.random() * 130);
    }
    onShow(p, s);
  }

  // Once per project, a quick diagonal wave shows that there is more behind.
  const hinted = new Set();
  function hint(now) {
    if (hinted.has(shown.p) || projects[shown.p].shots.length < 2) return;
    hinted.add(shown.p);
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols;
      const r = (i / cols) | 0;
      if ((c + r) % 7 < 4) poke(c, r, now + 500 + (c + r) * 16, 210);
    }
  }

  function settle(now) {
    turning = false;
    if (wanted && wanted.p === shown.p && wanted.s === shown.s) wanted = null;
    if (wanted) { take(); return; }
    prime().then(() => { if (alive && !turning && !wanted) hint(performance.now()); });
  }

  // ---- layout
  let stripH = 0;

  function build() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const nextCols = w >= 560 ? 48 : 32;
    const nextRows = (nextCols * 10) / 16;
    if (nextCols !== cols) {
      cols = nextCols;
      rows = nextRows;
      if (wall) { rig.remove(wall); tilePart.geo.dispose(); }
      tiles = flipField(cols * rows, FLIP_MS, snap);
      for (let i = 0; i < cols * rows; i++) tiles.jump(i, side);
      pokeUntil = new Float64Array(cols * rows);
      poked.length = 0;
      tilePart = instanced(tileBase, cols, rows, tiles);
      tileMat.uniforms.uGrid.value.set(cols, rows);
      wall = new THREE.Mesh(tilePart.geo, tileMat);
      wall.frustumCulled = false;
      rig.add(wall);
    }
    const pitch = cols / STRIP_COLS;
    const margin = MARGIN * (cols / 48);
    stripH = pitch * STRIP_ROWS;
    const signW = cols + margin * 2;
    const signH = rows + stripH + margin * 3;
    const top = signH / 2;
    wall.position.set(0, top - margin - rows / 2, 0);
    strip.position.set(0, -top + margin + stripH / 2, 0);
    strip.scale.setScalar(pitch);
    const edge = cols * 0.009;
    frame.scale.set(signW, signH, 1.2);
    frame.position.set(0, 0, -0.75);
    trim.scale.set(signW + edge * 2, signH + edge * 2, 1.6);
    trim.position.set(0, 0, -1.05);
    const postH = signH * 0.5;
    posts.forEach((mesh, i) => {
      mesh.scale.set(cols * 0.045, postH, 0.9);
      mesh.position.set((i ? 1 : -1) * cols * 0.27, -top - postH / 2, -1);
    });

    // Fit the sign with room for its turn, and let the posts run off the bottom.
    const aspect = w / h;
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const fitW = (signW * 1.05) / (2 * t * aspect);
    const fitH = (signH * 1.16) / (2 * t);
    const dist = Math.max(fitW, fitH);
    camera.aspect = aspect;
    camera.near = dist * 0.5;
    camera.far = dist * 2;
    const spare = 2 * t * dist - signH * 1.08;
    camera.position.set(0, -Math.max(0, spare) / 2, dist); // spare height goes below the sign
    camera.updateProjectionMatrix();
    dirty = true;
    if (wanted) take();
  }

  // ---- pointer
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const inverse = new THREE.Matrix4();
  const tilt = { base: -0.17, x: 0, y: -0.6, tx: 0, ty: 0 };
  let last = null;

  function locate(e) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    wall.updateWorldMatrix(true, false);
    inverse.copy(wall.matrixWorld).invert();
    ray.ray.applyMatrix4(inverse);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    return { c: hit.x + (cols - 1) / 2, r: (rows - 1) / 2 - hit.y };
  }

  const inside = (at) => at && at.c > -0.5 && at.r > -0.5 && at.c < cols - 0.5 && at.r < rows - 0.5;

  function poke(c, r, at, hold) {
    if (turning || c < 0 || r < 0 || c >= cols || r >= rows) return;
    const i = r * cols + c;
    tiles.set(i, 1 - side, at);
    if (!pokeUntil[i]) poked.push(i);
    pokeUntil[i] = at + hold;
  }

  function brush(at, now) {
    const radius = cols > 40 ? 2.5 : 1.8;
    const reach = Math.ceil(radius);
    const cc = Math.round(at.c);
    const cr = Math.round(at.r);
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        if (Math.hypot(cc + dx - at.c, cr + dy - at.r) <= radius) poke(cc + dx, cr + dy, now, 640);
      }
    }
  }

  function onMove(e) {
    if (!shown) return;
    const at = locate(e);
    if (e.pointerType === 'mouse') { tilt.tx = -ndc.y * 0.05; tilt.ty = ndc.x * 0.12; }
    if (!at) return;
    const now = performance.now();
    if (last) {
      const span = Math.min(40, Math.max(1, Math.ceil(Math.hypot(at.c - last.c, at.r - last.r))));
      for (let k = 1; k <= span; k++) {
        brush({ c: last.c + ((at.c - last.c) * k) / span, r: last.r + ((at.r - last.r) * k) / span }, now);
      }
    } else {
      brush(at, now);
    }
    last = at;
  }

  function onLeave() {
    last = null;
    tilt.tx = 0;
    tilt.ty = 0;
  }

  function onClick(e) {
    if (!shown) return;
    const at = locate(e);
    if (inside(at)) turn(1, at);
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', onLeave);
  canvas.addEventListener('click', onClick);

  // ---- loop
  let raf = 0;
  let onScreen = true;

  function frameLoop(now) {
    raf = 0;
    if (!wall) { schedule(); return; }

    for (let k = poked.length - 1; k >= 0; k--) {
      const i = poked[k];
      if (now >= pokeUntil[i]) {
        pokeUntil[i] = 0;
        tiles.set(i, side, now);
        poked[k] = poked[poked.length - 1];
        poked.pop();
      }
    }

    const movedTiles = tiles.step(now);
    const movedDots = dots.step(now);
    if (movedTiles) tilePart.values.needsUpdate = true;
    if (movedDots) dotPart.values.needsUpdate = true;
    if (turning && shown && !tiles.busy) settle(now);

    const dx = tilt.tx - tilt.x;
    const dy = tilt.base + tilt.ty - tilt.y;
    if (Math.abs(dx) > 2e-4 || Math.abs(dy) > 2e-4) {
      tilt.x += dx * 0.07;
      tilt.y += dy * 0.07;
      rig.rotation.set(tilt.x, tilt.y, 0);
      dirty = true;
    }

    if (movedTiles || movedDots || dirty) {
      renderer.render(scene, camera);
      dirty = false;
    }
    schedule();
  }

  function schedule() {
    if (alive && !raf && onScreen && !document.hidden) raf = requestAnimationFrame(frameLoop);
  }

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  }, { rootMargin: '80px' });
  io.observe(host);
  const onVisibility = () => schedule();
  document.addEventListener('visibilitychange', onVisibility);

  let resizeRaf = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(build);
  });
  ro.observe(host);

  function go(p, s = 0, from = null) {
    wanted = { p, s, from };
    take();
  }

  function turn(step, from = null) {
    const at = wanted || shown;
    if (!at) return;
    const count = projects[at.p].shots.length;
    if (count < 2) return;
    go(at.p, (at.s + step + count) % count, from);
  }

  build();
  schedule();

  return {
    go,
    turn,
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.remove();
      cache.forEach((entry) => entry.tex && entry.tex.dispose());
      [box, tileBase, dotBase, dotPart.geo, tilePart && tilePart.geo, yellow, dark, post, tileMat, dotMat, blank].forEach((x) => x && x.dispose());
      renderer.dispose();
    },
  };
}
