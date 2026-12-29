// December 20 to 26: snow, on everything that's already there. The mountains, trees and hills are read
// from the page, so the snow still fits if their shapes ever change.
import { backHill, frontHill, type Point } from '../../utils/hills';
import { seeded } from '../../utils/seeded';
import { between, type Scene } from './stage';

/** Every corner of a drawing made only of straight lines. */
const corners = (path: Element) => {
  const numbers = path.getAttribute('d')!.split(/[HV]/)[0].match(/-?\d+(\.\d+)?/g)!.map(Number);
  return Array.from({ length: Math.floor(numbers.length / 2) }, (_, i): Point => [numbers[i * 2], numbers[i * 2 + 1]]);
};
const line = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
const along = ([x1, y1]: Point, [x2, y2]: Point, t: number): Point => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];

/** A white cap with a ragged edge on every peak, darker on the side facing away from the moon. */
function caps(ridge: Element, light: string, dark: string) {
  const points = corners(ridge);
  return points.slice(1, -1).map((peak, i) => {
    const [before, after] = [points[i], points[i + 2]];
    if (peak[1] >= before[1] || peak[1] >= after[1]) return '';
    const [left, right] = [along(peak, before, 0.36), along(peak, after, 0.36)];
    const drip = Math.min(left[1], right[1]) - peak[1];
    const middle: Point = [peak[0] - 6, (left[1] + right[1]) / 2 + drip * 0.12];
    const ragged = (from: Point, to: Point): Point[] => [0.24, 0.5, 0.76].map((t, tooth) => {
      const [x, y] = along(from, to, t);
      return [x, y + (tooth === 1 ? -drip * 0.22 : drip * 0.3)];
    });
    return `<path d="M${line([peak, left, ...ragged(left, middle), middle])}z" fill="${light}" /><path d="M${line([peak, right, ...ragged(right, middle), middle])}z" fill="${dark}" />`;
  }).join('');
}

/** Snow along the upper edge of every branch on the windy side. */
function onBranches(tree: Element) {
  const points = corners(tree);
  // The outline runs down the right side, along the ground, and back up the left side.
  const left = points.slice(points.length / 2 + 1).reverse();
  const top = points[0];
  const thick = Math.max(1.6, (306 - top[1]) * 0.017);
  const strips = [];
  for (let i = 0; i < left.length; i += 2) {
    const [from, to] = [i ? left[i - 1] : top, left[i]];
    if (to[1] > 303) break;
    strips.push(`M${line([from, to, [to[0] + thick * 2.6, to[1] - thick * 0.5], [from[0] + thick * 0.9, from[1] + thick * 1.7]])}z`);
  }
  return `<path d="${strips.join('')}" fill="#a9b7dc" />`;
}

function onHills() {
  const { between: pickBetween } = seeded(1225);
  const edge: Point[] = [];
  for (let x = 0; x < 2560; x += pickBetween(55, 170)) edge.push([x, pickBetween(319, 350)]);
  edge.push([2560, 330]);
  const patches = Array.from({ length: 17 }, (_, i) => {
    const [x, y, w, h] = [i * 155 + pickBetween(0, 80), pickBetween(362, 388), pickBetween(48, 100), pickBetween(4, 8)];
    return `M${line([[x, y], [x + w * 0.22, y - h * 0.7], [x + w * 0.7, y - h], [x + w, y], [x + w * 0.74, y + h * 0.8], [x + w * 0.25, y + h * 0.6]])}z`;
  }).join('');
  return {
    back: `<path d="M${line(backHill)} 2560 340 0 340z" fill="#8492bb" />`,
    front: `<path d="M${line(frontHill)} ${line(edge.reverse())}z" fill="#c6d1ea" /><path d="${patches}" fill="#aab6d2" opacity="0.5" />`,
  };
}

const bulbs = ['#f2503b', '#ffc83d', '#57b86b', '#5aa2f0', '#ff8a1f'];
const signSnow = () => {
  const lights = Array.from({ length: 13 }, (_, i) => {
    const x = 14 + i * 24.5;
    // Hung up on every fourth bulb, and sagging in between.
    const y = 15 + Math.sin(((i % 4) / 4) * Math.PI) * 9;
    return { x, y };
  });
  const wire = lights.map(({ x, y }) => `${x} ${y}`).join(' ');
  return `<svg class="sign-snow" viewBox="0 -10 324 56">
    <path d="M3 15 ${wire} 321 15" fill="none" stroke="#1c2a1c" stroke-width="1.5" />
    ${lights.map(({ x, y }, i) => `<path class="bulb" style="--i:${i % 5}" d="M${x} ${y} ${x + 3.600} ${y + 5.500} ${x} ${y + 11} ${x - 3.600} ${y + 5.500}z" fill="${bulbs[i % 5]}" />`).join('')}
    <path d="M0 6 5-3 34-6 76-4 118-8 170-5 214-8 262-5 300-7 320-3 324 5 316 10 300 5 284 9 262 4 236 7 214 3 190 9 166 4 140 7 116 3 92 9 70 4 46 7 26 4 12 11z" fill="#dfe7f6" />
    <path d="M0 6 12 11 26 4 46 7 70 4 92 9 116 3 140 7 166 4 190 9 214 3 236 7 262 4 284 9 300 5 316 10 324 5 300 2 214 0 116 0 26 1z" fill="#a9b7dc" />
  </svg>`;
};

const tree = () => {
  // Bottom layer first, so every layer hangs over the one below.
  const layers = [[78, 128, 41], [54, 101, 33], [33, 75, 25], [15, 49, 17]].map(([top, bottom, reach], i) => {
    const drop = bottom - 6;
    return `<path d="M45 ${top} ${45 - reach} ${bottom} ${45 - reach * 0.55} ${drop} ${45 - reach * 0.28} ${bottom + 2} 45 ${drop}z" fill="${i % 2 ? '#3a6b43' : '#33603c'}" />
      <path d="M45 ${top} ${45 + reach} ${bottom} ${45 + reach * 0.55} ${drop} ${45 + reach * 0.28} ${bottom + 2} 45 ${drop}z" fill="${i % 2 ? '#2b5234' : '#26492e'}" />
      <path d="M${45 - reach} ${bottom} ${45 - reach * 0.62} ${bottom - (bottom - top) * 0.38} ${45 - reach * 0.68} ${bottom - 6}zM${45 + reach} ${bottom} ${45 + reach * 0.62} ${bottom - (bottom - top) * 0.38} ${45 + reach * 0.68} ${bottom - 6}z" fill="#dfe7f6" />`;
  }).join('');
  const baubles = [[41, 37], [51, 45], [34, 63], [47, 68], [58, 62], [30, 88], [43, 92], [56, 87], [66, 94], [22, 116], [36, 113], [50, 118], [64, 113]]
    .map(([x, y], i) => `<path class="bulb" style="--i:${i % 5}" d="M${x} ${y - 4} ${x + 3} ${y} ${x} ${y + 4} ${x - 3} ${y}z" fill="${bulbs[i % 5]}" />`).join('');
  return `<svg class="christmas-tree" viewBox="0 0 90 146">
    <path d="M39 124H51V144H39z" fill="#5a2a21" />${layers}${baubles}
    <path class="tree-star" d="M45 0 48 9 57 11 49.500 16 51 25 45 19.500 39 25 40.500 16 33 11 42 9z" fill="#ffc83d" />
  </svg>`;
};

const present = (name: string, face: string, side: string, ribbon: string) => `<svg class="present ${name}" viewBox="0 0 50 62">
  <path d="M4 30H46L44 62H6z" fill="${face}" /><path d="M2 20H48V31H2z" fill="${side}" /><path d="M20.500 20H29.500V62H20.500z" fill="${ribbon}" />
  <path d="M25 20 8 14 11 4 21 9zM25 20 42 14 39 4 29 9z" fill="${ribbon}" /><path d="M21 12H29V21H21z" fill="#e8b34a" />
</svg>`;

const reindeer = (x: number, i: number) => `<g transform="translate(${x} ${14 - i * 3})"><g class="reindeer" style="--i:${i}">
  <path d="M33 6 30-2 26-3M31 1 27 2M35 5 37-3 41-5M36 0 40 0" fill="none" stroke="#d3b48a" stroke-width="1.500" />
  <path d="M8 26 0 33-6 33-6 35.500 2 36 13 29zM26 27 37 28 43 33 41 35 36 31 24 30z" fill="#6b4a42" />
  <path d="M5 20 24 19 29 11 36 13 33 23 28 29 10 29 5 26 2 21z" fill="#8a6256" /><path d="M29 11 31 5 36 4 44 9 43 12 37 13 34 16z" fill="#8a6256" />
  <path d="M11 27 6 36 1 39 2 41 9 38 17 29zM27 26 34 33 41 34 41 36 32 36 23 29z" fill="#7a554a" />
  ${i === 2 ? '<path d="M44 6.500 47 9.500 44 12.500 41 9.500z" fill="#ff4a36" />' : ''}
</g></g>`;
const sleigh = `<div class="sleigh"><div><svg viewBox="0 -6 236 78">
  <path d="M70 41 110 39 150 35 196 31" fill="none" stroke="#a07a3e" stroke-width="1.400" />
  <path d="M10 41 7 25 17 15 32 19 36 41z" fill="#7d4c2e" /><path d="M17 15 32 19 36 41 24 41z" fill="#6a3f26" />
  <path d="M33 43 36 26 48 23 57 30 59 43z" fill="#c8362b" /><path d="M44 29 51 28 63 36 61 40 48 36z" fill="#a92a21" /><path d="M61 35 66 36 64 41 60 40z" fill="#f4efe6" />
  <path d="M43 10H55V18H43z" fill="#e8ae88" /><path d="M41 14 48 17 57 16 56 25 49 31 42 25z" fill="#f4efe6" />
  <path d="M41 9 45 1 53 2 57 9z" fill="#d8443a" /><path d="M45 1 36 5 34 10 42 7z" fill="#c8362b" /><path d="M32 8 36 8 37 12 33 13zM40 8 58 8 58 12 40 12z" fill="#f4efe6" />
  <path d="M12 39 60 42 63 28 73 25 71 45 62 57 25 57z" fill="#b92d24" /><path d="M12 39 60 42 63 28 73 25 72 30 66 32 63 47 15 44z" fill="#dc4a3f" />
  <path d="M27 57H31V65H27zM55 57H59V65H55zM12 64 66 64 77 54 80 57 68 68 12 68z" fill="#d8a94a" />
  ${[96, 142, 188].map(reindeer).join('')}
</svg></div></div>`;

const scene: Scene = ({ night, sign, campfire, isStill, put, putInDrawing, canvas }) => {
  const find = (part: string) => night.querySelector(part)!;
  const [far, near, grass] = [find('.ridge-far'), find('.ridge-near'), find('.grass')];
  putInDrawing(caps(far, '#8d9ac3', '#69759f'), (it) => far.after(it));
  putInDrawing(caps(near, '#6c789f', '#535e84'), (it) => near.after(it));
  night.querySelectorAll('.night-land:not(.grass) .sway path').forEach((trunk) => putInDrawing(onBranches(trunk), (it) => trunk.after(it)));
  const hills = onHills();
  putInDrawing(hills.back, (it) => grass.firstElementChild!.after(it));
  // Under the last bit of the drawing, which is the grass that sticks out.
  putInDrawing(hills.front, (it) => grass.lastElementChild!.before(it));

  put(sleigh, (it) => find('.night-land').before(it));
  if (sign) put(signSnow(), (it) => sign.append(it));
  if (campfire) {
    put(`<div class="fireside is-behind">${tree()}</div>`, (it) => campfire.prepend(it));
    put(`<div class="fireside">${present('is-red', '#c8362b', '#dc4a3f', '#ffd98a')}${present('is-green', '#23694a', '#2f8059', '#f4efe6')}</div>`, (it) => campfire.append(it));
  }

  // The snow itself. Flakes further away are smaller, slower and fainter.
  interface Flake { x: number; y: number; far: number; size: number; phase: number; isStar: boolean }
  let flakes: Flake[] = [];
  let time = 0;
  canvas((it) => night.append(it), (context, seconds, width, height) => {
    time += seconds;
    // Wind that comes and goes.
    const wind = 10 + Math.sin(time * 0.23) * 12 + Math.sin(time * 0.61) * 5;
    context.fillStyle = context.strokeStyle = '#e4ebfa';
    context.lineWidth = 1;
    flakes.forEach((flake) => {
      const { far, size, phase } = flake;
      flake.y += (20 + far * 42) * seconds;
      flake.x += (wind * (0.4 + far) + Math.sin(time * 0.9 + phase) * 9) * seconds;
      if (flake.y > height + 6) { flake.y = -6; flake.x = between(0, width); }
      if (flake.x > width + 6) flake.x = -6;
      else if (flake.x < -6) flake.x = width + 6;
      // Melts into the snow on the ground instead of falling through the dirt.
      context.globalAlpha = (0.3 + far * 0.55) * Math.min(1, Math.max(0, (height - 70 - flake.y) / 70));
      if (flake.isStar) {
        const turn = phase + time * 0.3;
        context.beginPath();
        for (let arm = 0; arm < 3; arm += 1) {
          const [dx, dy] = [Math.cos(turn + arm * 1.047) * size * 2, Math.sin(turn + arm * 1.047) * size * 2];
          context.moveTo(flake.x - dx, flake.y - dy);
          context.lineTo(flake.x + dx, flake.y + dy);
        }
        context.stroke();
      } else {
        context.beginPath();
        context.arc(flake.x, flake.y, size, 0, 6.283);
        context.fill();
      }
    });
  }, (width, height) => {
    const count = Math.round(Math.min(190, (width * height) / (isStill ? 12000 : 7000)));
    flakes = Array.from({ length: count }, (_, i) => {
      const far = Math.random() ** 1.6;
      return { x: between(0, width), y: between(0, height), far, size: 0.8 + far * 1.7, phase: between(0, 6), isStar: i % 11 === 0 };
    });
  });
};
export default scene;
