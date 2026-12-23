// Draws src/assets/textures/paper.webp: the dents and fibres of paper that's been crumpled and
// flattened again. Middle grey changes nothing, so with `soft-light` it works on any colour of paper.
// Run `node scripts/make-paper.mjs` after changing something.
import sharp from 'sharp';

const size = 512;
let state = 90210;
const random = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const smooth = (t) => t * t * (3 - 2 * t);
const wrap = (n, limit) => ((n % limit) + limit) % limit;

/** Soft noise from -1 to 1 that repeats at the edges. */
function noise(columns, rows = columns) {
  const grid = Array.from({ length: columns * rows }, () => random() * 2 - 1);
  return (x, y) => {
    const [gx, gy] = [(wrap(x, size) / size) * columns, (wrap(y, size) / size) * rows];
    const [x0, y0] = [Math.floor(gx), Math.floor(gy)];
    const [fx, fy] = [smooth(gx - x0), smooth(gy - y0)];
    const at = (cx, cy) => grid[(cy % rows) * columns + (cx % columns)];
    return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
  };
}

/** Dents that bend gently from one crease to the next, where the light suddenly changes. */
function dents(count) {
  const middles = Array.from({ length: count }, () => ({ x: random() * size, y: random() * size, depth: 0.45 + random() * 0.55 }));
  const reach = size / Math.sqrt(count);
  return (x, y) => {
    let [first, light] = [Infinity, 0];
    for (const middle of middles) {
      const dx = wrap(x - middle.x + size / 2, size) - size / 2;
      const dy = wrap(y - middle.y + size / 2, size) - size / 2;
      const away = dx * dx + dy * dy;
      // The light comes from the top left.
      if (away < first) [first, light] = [away, (-(dx * 0.55 + dy * 0.83) / reach) * middle.depth];
    }
    return light;
  };
}

const [bend, bendToo, wobble, wobbleToo] = [noise(4), noise(4), noise(17), noise(17)];
const [large, medium, small] = [dents(9), dents(34), dents(130)];
const [patch, patchToo, fibre] = [noise(5), noise(4), noise(40, 170)];

const pixels = Buffer.alloc(size * size);
for (let y = 0; y < size; y += 1) {
  for (let x = 0; x < size; x += 1) {
    // Bent, because no crease in paper is straight.
    const px = x + bend(x, y) * 26 + wobble(x, y) * 3;
    const py = y + bendToo(x, y) * 26 + wobbleToo(x, y) * 3;
    // Some parts are more crumpled than others.
    const light = large(px, py) * 0.36 + medium(px + 90, py) * Math.max(0.15, 0.4 + patch(x, y) * 0.5) * 0.75
      + small(px, py + 50) * Math.max(0, patchToo(x, y)) * 0.3 + fibre(x, y) * 0.03;
    pixels[y * size + x] = Math.max(0, Math.min(255, Math.round(128 + light * (light > 0 ? 150 : 120))));
  }
}

await sharp(pixels, { raw: { width: size, height: size, channels: 1 } })
  .webp({ quality: 62, effort: 6 })
  .toFile(new URL('../src/assets/textures/paper.webp', import.meta.url).pathname);
