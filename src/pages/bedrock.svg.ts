// The rock behind the footer: big slabs packed together with dark cracks in between. Every slab is
// cut into flat faces that are lit from the top left, like the stones further up.
// It's a picture of its own, so pages stay small and only load it near the end.
import { seeded } from '../utils/seeded';

const { random, between } = seeded(4242);
const [width, height] = [2560, 990];
/** This much sticks up into the soil above the footer. Has to match soil.css. */
const above = 130;
type Point = [number, number];

// Slabs are wider than they're tall, so distances up and down count for more.
const flat = 1.75;
const middles: Point[] = [];
for (let y = 2, row = 0; y < height + 120; row += 1) {
  // Smaller rubble at the top, bigger slabs further down.
  const tall = 58 + row * 16;
  for (let x = -100 + (row % 2) * tall; x < width + 200; x += tall * flat * between(0.75, 1.3)) {
    middles.push([x, y + between(-0.36, 0.36) * tall]);
  }
  y += tall;
}

/** Cuts away the part of a shape that's closer to `other` than to `mine`, and a bit more for the crack. */
const cut = (shape: Point[], mine: Point, other: Point, crack: number) => {
  const [nx, ny] = [other[0] - mine[0], (other[1] - mine[1]) * flat ** 2];
  const limit = ((other[0] ** 2 - mine[0] ** 2) + (other[1] ** 2 - mine[1] ** 2) * flat ** 2) / 2 - crack * Math.hypot(nx, ny);
  const past = (point: Point) => point[0] * nx + point[1] * ny - limit;
  return shape.flatMap((point, i): Point[] => {
    const next = shape[(i + 1) % shape.length];
    const [here, there] = [past(point), past(next)];
    const kept: Point[] = here <= 0 ? [point] : [];
    if ((here < 0 && there > 0) || (here > 0 && there < 0)) {
      const t = here / (here - there);
      kept.push([point[0] + (next[0] - point[0]) * t, point[1] + (next[1] - point[1]) * t]);
    }
    return kept;
  });
};

// All faces of the same brightness are one shape, so the whole wall is only a few elements.
const tones = ['#0b0807', '#0f0b0a', '#130f0d', '#171210', '#1c1613', '#221b17', '#2a211c'];
const faces = tones.map(() => '');
const add = (points: Point[], light: number) => {
  const tone = Math.max(0, Math.min(tones.length - 1, Math.round(light)));
  faces[tone] += `M${points.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join(' ')}z`;
};

let scratches = '';
let backing = '';
middles.forEach((mine) => {
  // The first row only shapes the jagged top of the second.
  if (mine[1] < 32) return;
  let shape: Point[] = [[mine[0] - 500, mine[1] - 400], [mine[0] + 500, mine[1] - 400], [mine[0] + 500, mine[1] + 400], [mine[0] - 500, mine[1] + 400]];
  middles.forEach((other) => {
    if (other !== mine && Math.abs(other[0] - mine[0]) < 700 && Math.abs(other[1] - mine[1]) < 420) shape = cut(shape, mine, other, between(1.2, 4.2));
  });
  if (shape.length < 3) return;
  // Chips along the edges, so no crack is a straight line.
  const rough = shape.flatMap((point, i): Point[] => {
    const next = shape[(i + 1) % shape.length];
    const long = Math.hypot(next[0] - point[0], next[1] - point[1]);
    if (long < 46) return [point];
    const [t, chip] = [between(0.3, 0.7), between(1, 7)];
    const [x, y] = [point[0] + (next[0] - point[0]) * t, point[1] + (next[1] - point[1]) * t];
    const away = Math.hypot(mine[0] - x, mine[1] - y);
    return [point, [x + ((mine[0] - x) / away) * chip, y + ((mine[1] - y) / away) * chip]];
  });
  // Dark cracks around it, so nothing shows through.
  backing += `M${rough.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join(' ')}z`;
  // Still covered in dirt at the top, then it gets darker again further down.
  const base = 2.5 - Math.max(0, 1 - mine[1] / 260) * 0.8 - (mine[1] / height) * 1.4 + between(-0.7, 0.7);
  const [cx, cy] = [mine[0] + between(-14, 14), mine[1] + between(-8, 8)];
  const top = rough.map(([x, y]): Point => {
    const reach = between(0.58, 0.84);
    return [cx + (x - cx) * reach, cy + (y - cy) * reach];
  });
  // The sloping sides, brighter the more they face the light.
  rough.forEach((point, i) => {
    const j = (i + 1) % rough.length;
    const [ex, ey] = [rough[j][0] - point[0], rough[j][1] - point[1]];
    const facing = (ey * -0.45 + -ex * -0.9) / Math.hypot(ex, ey);
    add([point, rough[j], top[j], top[i]], base + facing * 2.1 * between(0.6, 1.1));
  });
  // The front, broken into two or three faces.
  const splits = [0, Math.floor(rough.length * between(0.3, 0.45)), Math.floor(rough.length * between(0.6, 0.8))];
  splits.forEach((from, i) => {
    const to = splits[i + 1] ?? rough.length;
    add([[cx, cy], ...Array.from({ length: to - from + 1 }, (_, step) => top[(from + step) % top.length])], base + between(-0.6, 0.7));
  });
  // Hairline cracks and pits.
  if (random() < 0.45) {
    const [start, end] = [top[0], top[Math.floor(top.length / 2)]];
    const kink = (t: number): Point => [start[0] + (end[0] - start[0]) * t + between(-9, 9), start[1] + (end[1] - start[1]) * t + between(-9, 9)];
    scratches += `M${[start, kink(0.25), kink(0.45), kink(0.7)].map((point) => point.map(Math.round).join(' ')).join('L')}`;
  }
});

// Broken off pieces in the soil, fewer and smaller the higher they are.
const rubble = Array.from({ length: 150 }, () => {
  const deep = random() ** 0.55;
  const [x, y, size] = [between(0, width), 6 + deep * 66, between(2.5, 6) + deep * between(0, 13)];
  const corners = Math.round(between(5, 7));
  const points = Array.from({ length: corners }, (_, i): Point => {
    const angle = ((i + between(-0.25, 0.25)) / corners) * Math.PI * 2;
    return [x + Math.cos(angle) * size * between(0.9, 1.4), y + Math.sin(angle) * size * between(0.6, 0.9)];
  });
  const lit = [...points.filter(([, py]) => py < y), [x + size * 0.2, y - size * 0.1] as Point];
  const shape = (all: Point[]) => `M${all.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')}z`;
  return { stone: shape(points), lit: lit.length > 2 ? shape(lit) : '' };
});

// Grit on top of it all.
const specks = Array.from({ length: 340 }, () => {
  const [x, y, size] = [between(0, width), between(above, height), between(1.2, 3.4)];
  return { isLit: random() < 0.42, d: `M${x.toFixed(0)} ${y.toFixed(0)}l${size.toFixed(1)} ${(-size * 0.5).toFixed(1)} ${(size * 0.7).toFixed(1)} ${size.toFixed(1)} ${(-size).toFixed(1)} ${(size * 0.5).toFixed(1)}z` };
});

const specksOf = (lit: boolean) => specks.filter(({ isLit }) => isLit === lit).map(({ d }) => d).join('');
const picture = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMin slice" stroke-width="0.8" stroke-linejoin="round"><path d="${rubble.map(({ stone }) => stone).join('')}" fill="#1f1815"/><path d="${rubble.map(({ lit }) => lit).join('')}" fill="#302622"/><path d="${backing}" fill="#070504" stroke="#070504" stroke-width="5"/>${
  faces.map((d, i) => `<path d="${d}" fill="${tones[i]}" stroke="${tones[i]}"/>`).join('')
}<path d="${scratches}" fill="none" stroke="#050303" stroke-width="1.6"/><path d="${specksOf(false)}" fill="#070504"/><path d="${specksOf(true)}" fill="#2c231e"/></svg>`;

export const prerender = true;
export const GET = () => new Response(picture, { headers: { 'Content-Type': 'image/svg+xml' } });
