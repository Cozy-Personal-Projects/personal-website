// October 25 to November 1: a big low moon, a witch, jack-o'-lanterns around the fire, and more eyes
// in the trees than usual. The purple sky is in holidays.css.
import type { Scene } from './stage';

const moon = () => {
  const edge = Array.from({ length: 17 }, (_, i) => {
    const angle = (i / 17) * Math.PI * 2 - 1.5;
    return [50 + Math.cos(angle) * 48, 50 + Math.sin(angle) * 48].map((n) => n.toFixed(1)).join(' ');
  }).join(' ');
  return `<div class="moon"><svg viewBox="0 0 100 100">
    <clipPath id="moon-edge"><path d="M${edge}z" /></clipPath>
    <path d="M${edge}z" fill="#f3c477" />
    <g clip-path="url(#moon-edge)"><path d="M52 0 68 17 77 38 78 58 72 80 60 100H100V0z" fill="#e0a75f" />
    <path d="M24 28 36 22 43 28 41 38 30 42 21 37zM56 22 63 20 65 28 57 29zM54 52 64 49 70 58 64 69 53 65zM28 64 37 60 41 67 36 75 26 73z" fill="#dca257" /></g>
  </svg></div>`;
};

const witch = `<div class="witch"><div><svg viewBox="0 -10 112 74">
  <path d="M68 24 46 27 27 35 37 37 25 47 42 46 62 51z" fill="#3b2d73" />
  <path d="M40 50 108 39 108 42.500 41 54z" fill="#7d4931" />
  <path d="M43 47 24 42 11 44 15 48 5 51 13 55 9 62 25 60 44 55z" fill="#c98a3a" /><path d="M24 42 43 47 44 51 14 51z" fill="#dda04b" /><path d="M39 46.500 44 46 45 55 40 56z" fill="#7d4931" />
  <path d="M63 14 71 12 72 25 63 31 66 22z" fill="#e0752a" />
  <path d="M65 25 76 25 83 38 80 50 57 52 59 38z" fill="#5b47a6" /><path d="M76 25 83 38 80 50 72 51 74 38z" fill="#4c3a90" />
  <path d="M62 47 80 47 89 55 84 60 71 53z" fill="#4c3a90" /><path d="M89 54 98 55 97 60 83 60z" fill="#211a40" />
  <path d="M72 30 78 29 91 39 88 44 74 39z" fill="#7460c2" /><path d="M88 38 94 37 94 43 87 44z" fill="#9ccc5a" />
  <path d="M69 13 81 11 83 17 89 21 82 22 79 27 70 26z" fill="#9ccc5a" /><path d="M77 15.500 80 15 80 18 77 18.500z" fill="#211a40" />
  <path d="M63 12 63 3 46 1 59-7 73-6 82 9z" fill="#4c3a90" /><path d="M59-7 73-6 82 9 74 10 68-1z" fill="#5b47a6" />
  <path d="M63 8 80.500 5 82.500 9 63 13z" fill="#f08a24" /><path d="M54 14 91 7 92 10 56 18z" fill="#3b2d73" />
</svg></div></div>`;

const pumpkin = (name: string) => `<svg class="pumpkin ${name}" viewBox="0 0 70 62">
  <path d="M35 14 48 12 60 18 68 31 66 46 56 57 42 60 28 60 14 57 4 46 2 31 10 18 22 12z" fill="#e8700f" />
  <path d="M10 18 2 31 4 46 14 57 18 57 13 44 13 30 18 14zM60 18 68 31 66 46 56 57 52 57 57 44 57 30 52 14z" fill="#c4540b" />
  <path d="M29 13.500 41 13.500 47 32 44 60 26 60 23 32z" fill="#f98a1f" />
  <path d="M30 15 29 6 35 1 42 3 38 7 41 15z" fill="#4a7a35" /><path d="M35 1 42 3 38 7 41 15 36 15 34 7z" fill="#38602a" />
  <path class="pumpkin-face" d="M17 25 31 32 19 36zM53 25 39 32 51 36zM35 34 39 40 31 40zM12 41 20 44 24 41 30 45 35 42 40 45 46 41 50 44 58 41 51 52 45 49 40 53 35 50 30 53 25 49 19 52z" />
</svg>`;

const spider = `<div class="spider"><svg viewBox="0 0 32 26"><path d="M13 13 7 9 2 13M13 15 6 14 1 19M13 17 7 19 4 25M14 19 11 22 10 26M19 13 25 9 30 13M19 15 26 14 31 19M19 17 25 19 28 25M18 19 21 22 22 26" fill="none" stroke="#120d14" stroke-width="1.6" stroke-linejoin="bevel" /><path d="M16 0 21 5 21 13 16 17 11 13 11 5z" fill="#120d14" /><path d="M16 13 20 16 18.500 21 13.500 21 12 16z" fill="#1d1620" /><path d="M13.700 17.500h1.700v1.700h-1.700zM16.700 17.500h1.700v1.700h-1.700z" fill="#ff8a1f" /></svg></div>`;

const web = '<svg class="web" viewBox="0 0 60 56"><path d="M0 0 58 6M0 0 44 32M0 0 22 48M0 0 3 55M16 1.700 14 10 7 15 1 15M30 3 26 19 13.500 29 1.700 29M45 4.600 38 27.500 19.500 43 2.500 44" fill="none" stroke="#e9e2f2" stroke-width="0.9" /></svg>';

const scene: Scene = ({ night, sign, campfire, put }) => {
  const land = night.querySelector('.night-land')!;
  put(moon(), (it) => land.before(it));
  put(witch, (it) => land.before(it));

  // More eyes, in trees picked the same way as for the pair that's always there.
  const eyes = night.querySelector<SVGGElement>('.eyes');
  if (eyes) {
    const lookouts: { x: number; y: number; room: number }[] = JSON.parse(eyes.dataset.lookouts ?? '[]');
// Each pair is a tiny picture of its own, so blinking doesn't redraw the whole forest.
    put(`<div class="lookouts">${lookouts.map(({ x, y }, i) => `<svg class="spooky-eyes" viewBox="-10 -4 20 8" style="--x:${x / 2560 - 0.5};bottom:${460 - y - (i % 3) * 9}px;scale:${[1, 0.8, 0.9][i % 3]};animation-delay:${(-i * 3.7).toFixed(1)}s;animation-duration:${11 + (i % 4) * 2}s"><path d="M-6-3-2.500 0-6 3-9.500 0zM6-3 9.500 0 6 3 2.500 0z" /></svg>`).join('')}</div>`, (it) => land.after(it));
  }
  put('<div class="fog"><i></i><i></i></div>', (it) => night.append(it));

  if (sign) {
    put(spider, (it) => sign.append(it));
    put(`<div class="web-corner">${web}</div>`, (it) => sign.append(it));
  }
  if (campfire) {
    put(`<div class="fireside">${pumpkin('is-small')}${pumpkin('is-big')}${pumpkin('is-right')}</div>`, (it) => campfire.append(it));
  }
};
export default scene;
