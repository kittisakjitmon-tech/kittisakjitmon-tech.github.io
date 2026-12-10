// 5x7 dot-matrix glyphs, the same grid a flip-dot price sign uses.
// Each glyph is seven rows of five cells; "#" is a lit dot.
const RAW = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#',
  B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.',
  D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####',
  F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.###.',
  H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '.###.|..#..|..#..|..#..|..#..|..#..|.###.',
  J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#',
  L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#',
  N: '#...#|##..#|#.#.#|#..##|#...#|#...#|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
  P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#',
  R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.',
  T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
  V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#',
  X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..',
  Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.',
  1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
  2: '.###.|#...#|....#|...#.|..#..|.#...|#####',
  3: '#####|...#.|..#..|...#.|....#|#...#|.###.',
  4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.',
  5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '..##.|.#...|#....|####.|#...#|#...#|.###.',
  7: '#####|....#|...#.|..#..|.#...|.#...|.#...',
  8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.',
  9: '.###.|#...#|#...#|.####|....#|...#.|.##..',
  '+': '.....|..#..|..#..|#####|..#..|..#..|.....',
  '-': '.....|.....|.....|#####|.....|.....|.....',
  '.': '.....|.....|.....|.....|.....|.##..|.##..',
  '/': '....#|....#|...#.|..#..|.#...|#....|#....',
  '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#',
  ' ': '.....|.....|.....|.....|.....|.....|.....',
};

export const GLYPHS = Object.fromEntries(
  Object.entries(RAW).map(([ch, rows]) => [ch, rows.split('|')]),
);

/**
 * Fit lines of text onto a cols x rows dot grid at the largest scale that
 * fits, wrapping on spaces when a line is too long.
 * Returns a Uint8Array (1 = lit) or null when the text cannot fit.
 */
export function layoutText(lines, cols, rows) {
  for (const s of [3, 2, 1]) {
    const maxChars = Math.floor((cols - 2 + s) / (6 * s));
    const wrapped = [];
    let ok = true;
    for (const line of lines) {
      let cur = '';
      for (const word of line.split(' ')) {
        if (word.length > maxChars) { ok = false; break; }
        const next = cur ? `${cur} ${word}` : word;
        if (next.length <= maxChars) cur = next;
        else { wrapped.push(cur); cur = word; }
      }
      if (!ok) break;
      wrapped.push(cur);
    }
    if (!ok) continue;

    const gap = s === 1 ? 2 : 2 * s + 1;
    const height = wrapped.length * 7 * s + (wrapped.length - 1) * gap;
    if (height > rows - 2) continue;

    const grid = new Uint8Array(cols * rows);
    const top = Math.floor((rows - height) / 2);
    wrapped.forEach((text, li) => {
      const width = text.length * 6 * s - s;
      const left = Math.floor((cols - width) / 2);
      const y0 = top + li * (7 * s + gap);
      [...text].forEach((ch, ci) => {
        const glyph = GLYPHS[ch] || GLYPHS[' '];
        const x0 = left + ci * 6 * s;
        for (let gy = 0; gy < 7; gy++) {
          for (let gx = 0; gx < 5; gx++) {
            if (glyph[gy][gx] !== '#') continue;
            for (let dy = 0; dy < s; dy++) {
              for (let dx = 0; dx < s; dx++) {
                grid[(y0 + gy * s + dy) * cols + x0 + gx * s + dx] = 1;
              }
            }
          }
        }
      });
    });
    return grid;
  }
  return null;
}
