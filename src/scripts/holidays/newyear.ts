// December 31 to January 2: rockets go up from behind the trees, the plane that always crosses the sky
// comes back with a banner, and once it's gone the sparks spell out the year.
import { newYearOn } from '../../utils/calendar';
import { between, pick, type Scene } from './stage';

interface Spark {
  x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string;
  /** How fast it slows down, and how fast it falls. */
  drag: number; weight: number;
  /** Where it belongs, for sparks that are part of the year. */
  home?: [number, number];
}
interface Rocket { x: number; y: number; fromX: number; fromY: number; toX: number; toY: number; age: number; life: number; burst: () => void }
interface Flash { x: number; y: number; size: number; age: number; color: string }

// The fire's own colours, and a few that aren't.
const palettes = [['#fddc02', '#fd8d01', '#f73b01'], ['#ffe9c4', '#fddc02'], ['#8fc4ff', '#5aa2f0', '#ffe9c4'], ['#ff9ac2', '#f2503b', '#ffe9c4'], ['#8be0a4', '#57b86b', '#fddc02']];

const words = 'happy new year!';
const banner = `<div class="towed"><span class="tow-cloth">${[...words].map((letter, i) => `<i style="--i:${words.length - i}">${letter === ' ' ? '&nbsp;' : letter}</i>`).join('')}</span><span class="tow-rope"></span>
  <svg viewBox="0 0 62 30"><path d="M3 5H10L17 13H50L60 17 50 22H15L8 17z" fill="#8a8fb8" /><path d="M15 22 8 17 56 17 50 22z" fill="#6b7099" /><path d="M36 13 40 8H48L51 13z" fill="#ffd27a" /><path d="M32 17 20 28H28L45 18z" fill="#565b84" /><path class="propeller" d="M60 8H62V26H60z" fill="#ffe9c4" /></svg></div>`;

const rockets = `<svg class="rockets" viewBox="0 0 70 84">${[[13, 24, -9, '#c8362b', '#ffd98a'], [34, 12, 3, '#2f6fb3', '#f4efe6'], [55, 28, 11, '#d98a1c', '#c8362b']].map(([x, y, tilt, body, tip]) => `
  <g transform="rotate(${tilt} ${x} 80)"><path d="M${Number(x) + 3} ${Number(y) + 18}H${Number(x) + 5.500}V82H${Number(x) + 3}z" fill="#95553d" /><path d="M${Number(x) - 6} ${y}H${Number(x) + 6}V${Number(y) + 30}H${Number(x) - 6}z" fill="${body}" /><path d="M${Number(x) - 6} ${Number(y) + 9}H${Number(x) + 6}V${Number(y) + 14}H${Number(x) - 6}z" fill="${tip}" /><path d="M${Number(x) - 8} ${y} ${x} ${Number(y) - 12} ${Number(x) + 8} ${y}z" fill="${tip}" /></g>`).join('')}</svg>`;

/** Points inside big letters, spread evenly. */
function dots(text: string, height: number, gap: number) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const font = `600 ${height * 1.35}px 'Bricolage Grotesque', system-ui, sans-serif`;
  context.font = font;
  const spacing = height * 0.18;
  const widths = [...text].map((letter) => context.measureText(letter).width + spacing);
  const width = widths.reduce((sum, one) => sum + one, 0);
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height * 1.2);
  context.font = font;
  let x = 0;
  // A bit fatter than the font, so there's room for more than one spark across.
  context.lineWidth = height * 0.07;
  [...text].forEach((letter, i) => {
    context.fillText(letter, x + spacing / 2, height * 1.1);
    context.strokeText(letter, x + spacing / 2, height * 1.1);
    x += widths[i];
  });
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const points: [number, number][] = [];
  for (let row = gap / 2; row < canvas.height; row += gap) {
    for (let column = gap / 2; column < canvas.width; column += gap) {
      if (data[(Math.floor(row) * canvas.width + Math.floor(column)) * 4 + 3] > 120) points.push([column - width / 2, row - height * 0.6]);
    }
  }
  return points;
}

const scene: Scene = ({ night, campfire, date, isStill, put, canvas, onEnd, onSight }) => {
  const year = String(newYearOn(date));
  const land = night.querySelector('.night-land')!;
  if (campfire) put(`<div class="fireside">${rockets}</div>`, (it) => campfire.append(it));

  const sparks: Spark[] = [];
  const inAir: Rocket[] = [];
  const flashes: Flash[] = [];
  let [width, height] = [0, 0];

  // Bursts stay out of the way of the text: next to it on wide screens, above it on small ones.
  const isWide = () => width > 1080;
  const room = () => {
    if (isWide()) return { left: 0.5, right: 0.95, top: 120, bottom: Math.min(height * 0.4, 400), size: 1 };
    if (width > 790) return { left: 0.7, right: 0.96, top: 100, bottom: 250, size: 0.7 };
    return { left: 0.08, right: 0.92, top: 84, bottom: 118, size: 0.42 };
  };

  function explode(x: number, y: number, size: number) {
    const colors = pick(palettes);
    const kind = pick(['ball', 'ball', 'ring', 'willow'] as const);
    const count = Math.round((kind === 'willow' ? 70 : 90) * (0.55 + size * 0.45));
    const power = between(260, 340) * size;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + between(-0.06, 0.06);
      const speed = power * (kind === 'ring' ? (i % 4 ? 1 : 0.45) : Math.sqrt(between(0.06, 1)));
      sparks.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0,
        life: kind === 'willow' ? between(2.1, 3) : between(1.3, 2.2), size: between(2.2, 4) * (0.6 + size * 0.4),
        color: kind === 'willow' ? '#ffd27a' : colors[i % colors.length], drag: 2.1, weight: (kind === 'willow' ? 62 : 38) * size,
      });
    }
    flashes.push({ x, y, size: 190 * size, age: 0, color: colors[0] });
  }

  function yearPlace(): [number, number, number] {
    if (isWide()) return [width * 0.72, Math.min(height * 0.24, 230), Math.min(120, width * 0.07)];
    if (width > 790) return [width * 0.83, 190, 60];
    return [width / 2, 104, 44];
  }
  function spellYear(x: number, y: number, tall: number) {
    const life = 5.2;
    dots(year, tall, Math.max(4, tall / 14)).forEach(([dx, dy]) => sparks.push({
      x, y, vx: 0, vy: 0, age: 0, life: life + between(-0.6, 0.4), size: Math.max(2.1, tall / 27),
      // Hot at the top and cooler further down, like the fire.
      color: ['#fff3d6', '#ffe48a', '#fddc02', '#febb01', '#fd8d01'][Math.max(0, Math.min(4, Math.floor((dy / tall + 0.5) * 5)))], drag: 0, weight: 0, home: [x + dx, y + dy],
    }));
    flashes.push({ x, y, size: tall * 2.4, age: 0, color: '#fddc02' });
  }

  function launch(toX: number, toY: number, burst: () => void) {
    // Behind the trees, where the drawing of the land hides the start.
    const fromX = toX + between(-0.05, 0.05) * width;
    const fromY = height - 170;
    inAir.push({ x: fromX, y: fromY, fromX, fromY, toX, toY, age: 0, life: between(1.1, 1.5), burst });
  }
  function launchAny() {
    const { left, right, top, bottom, size } = room();
    const [x, y] = [between(left, right) * width, between(top, bottom)];
    launch(x, y, () => explode(x, y, size * between(0.75, 1.1)));
  }

  /** Everything is cut from diamonds, like the fire and the stars. */
  function diamond(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
    context.beginPath();
    context.moveTo(x, y - size);
    context.lineTo(x + size, y);
    context.lineTo(x, y + size);
    context.lineTo(x - size, y);
    context.fill();
  }

  function drawSparks(context: CanvasRenderingContext2D, seconds: number) {
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const spark = sparks[i];
      spark.age += seconds;
      const t = spark.age / spark.life;
      if (t >= 1) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
      let size = spark.size;
      context.fillStyle = context.strokeStyle = spark.color;
      if (spark.home) {
        // Shoots into place, glitters there, and rains down.
        const pull = 1 - Math.exp(-7 * seconds);
        const falling = Math.max(0, t - 0.72);
        spark.x += (spark.home[0] - spark.x) * pull;
        spark.y += (spark.home[1] + falling * falling * 520 - spark.y) * pull;
        context.globalAlpha = t < 0.72 ? 0.88 + Math.sin(spark.age * 7 + spark.life * 40) * 0.12 : (1 - t) / 0.28;
      } else {
        const slow = Math.exp(-spark.drag * seconds);
        spark.vx *= slow;
        spark.vy = spark.vy * slow + spark.weight * seconds;
        spark.x += spark.vx * seconds;
        spark.y += spark.vy * seconds;
        size *= 1 - t * 0.55;
        context.globalAlpha = (1 - t) ** 0.8 * 0.45;
        context.lineWidth = size * 0.8;
        context.beginPath();
        context.moveTo(spark.x, spark.y);
        context.lineTo(spark.x - spark.vx * 0.11, spark.y - spark.vy * 0.11);
        context.stroke();
        context.globalAlpha = (1 - t) ** 0.8;
      }
      diamond(context, spark.x, spark.y, size);
    }
    context.globalAlpha = 1;
  }

  function drawFlashes(context: CanvasRenderingContext2D, seconds: number) {
    for (let i = flashes.length - 1; i >= 0; i -= 1) {
      const flash = flashes[i];
      flash.age += seconds;
      // A soft glow that fades slowly, never a hard blink.
      const strength = 0.24 * (1 - flash.age / 1.1) * Math.min(1, flash.age / 0.12);
      if (flash.age >= 1.1) { flashes.splice(i, 1); continue; }
      const glow = context.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, flash.size);
      glow.addColorStop(0, flash.color);
      glow.addColorStop(1, `${flash.color}00`);
      context.globalAlpha = Math.max(0, strength);
      context.fillStyle = glow;
      context.fillRect(flash.x - flash.size, flash.y - flash.size, flash.size * 2, flash.size * 2);
    }
    context.globalAlpha = 1;
  }

  function drawRockets(context: CanvasRenderingContext2D, seconds: number) {
    for (let i = inAir.length - 1; i >= 0; i -= 1) {
      const rocket = inAir[i];
      rocket.age += seconds;
      const t = Math.min(1, rocket.age / rocket.life);
      const up = 1 - (1 - t) ** 2;
      rocket.x = rocket.fromX + (rocket.toX - rocket.fromX) * t;
      rocket.y = rocket.fromY + (rocket.toY - rocket.fromY) * up;
      sparks.push({ x: rocket.x, y: rocket.y + 4, vx: between(-12, 12), vy: between(20, 60), age: 0, life: between(0.25, 0.6), size: between(1, 1.9), color: pick(palettes[0]), drag: 1, weight: 30 });
      context.fillStyle = '#ffe9c4';
      diamond(context, rocket.x, rocket.y, 3);
      if (t >= 1) { inAir.splice(i, 1); rocket.burst(); }
    }
  }

  // One round: the plane crosses, and the year goes up after it's gone.
  const [round, crossing, yearAt] = [34_000, 23_000, 24_500];
  const plane = put(banner, (it) => land.before(it));
  let flight: Animation | undefined;
  if (!isStill) {
    flight = plane.animate(
      [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100vw)', offset: crossing / round }, { transform: 'translateX(100vw)' }],
      { duration: round, iterations: Infinity },
    );
    onEnd(() => flight?.cancel());
    onSight((isVisible) => (isVisible ? flight?.play() : flight?.pause()));
  }

  let nextLaunch = 0.2;
  let lastMoment = 0;
  let salvo = 3;
  canvas((it) => plane.before(it), (context, seconds) => {
    if (!isStill && seconds) {
      const moment = Number(flight?.currentTime ?? 0) % round;
      if (lastMoment < yearAt && moment >= yearAt) {
        const [x, y, tall] = yearPlace();
        launch(x, y, () => spellYear(x, y, tall));
      }
      lastMoment = moment;
      nextLaunch -= seconds;
      // Quieter while the year is up, so it can be read.
      const isYearUp = moment > yearAt - 1200 && moment < yearAt + 6200;
      if (nextLaunch <= 0 && !isYearUp) {
        launchAny();
        salvo -= 1;
        nextLaunch = salvo > 0 ? 0.35 : between(0.8, 1.9);
        // Every now and then a few go up together.
        if (salvo < -5) salvo = pick([2, 3]);
      }
    }
    drawFlashes(context, seconds);
    drawRockets(context, seconds);
    drawSparks(context, seconds);
  }, (newWidth, newHeight) => {
    [width, height] = [newWidth, newHeight];
    if (!isStill) return;
    // A single picture: the year, and two fireworks caught in the middle of going off.
    sparks.length = flashes.length = 0;
    const [x, y, tall] = yearPlace();
    spellYear(x, y, tall);
    sparks.forEach((spark) => { if (spark.home) [spark.x, spark.y] = spark.home; });
    const lettering = sparks.splice(0);
    const { size } = room();
    if (isWide()) [[0.55, 0.36], [0.92, 0.2]].forEach(([left, top]) => explode(width * left, height * top, size));
    sparks.forEach((spark) => { spark.age = 0.3; spark.x += spark.vx * 0.24; spark.y += spark.vy * 0.24; spark.vx *= 0.5; spark.vy *= 0.5; });
    sparks.push(...lettering);
  });
};
export default scene;
