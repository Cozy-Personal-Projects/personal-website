// Every sound on the site. Nearly all of them are recordings of real things (see sound-files.ts and
// src/assets/sounds). Browsers only allow sound once someone has clicked something, so nothing
// plays before that.
import { load, loadEverything, pickTake } from './sound-files';

interface Tone { at?: number; length: number; from: number; to?: number; volume: number; attack?: number; shape?: OscillatorType }
interface Clip { at?: number; volume: number; /** 1 is as recorded, 2 is twice as fast and an octave up. */ rate?: number; /** Slides to this rate while it plays. */ to?: number }

const between = (low: number, high: number) => low + Math.random() * (high - low);
const pick = <T>(options: T[]) => options[Math.floor(Math.random() * options.length)];

/** The two ways to make a sound, playing into `output`. */
function kit(context: BaseAudioContext, output: AudioNode) {
  const start = context.currentTime + 0.005;

  return {
    // One take of a recording. All files are equally loud, so volumes can be compared.
    clip(name: string, { at = 0, volume, rate = 1, to }: Clip) {
      const buffer = pickTake(name);
      if (!buffer) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      // Slightly different every time, so clicking around doesn't sound like a machine.
      const real = rate * between(0.96, 1.04);
      source.buffer = buffer;
      source.playbackRate.setValueAtTime(real, start + at);
      if (to) source.playbackRate.linearRampToValueAtTime(to, start + at + buffer.duration / real);
      gain.gain.value = volume * between(0.9, 1);
      source.connect(gain).connect(output);
      source.start(start + at);
    },
    // A plain note, sliding from one pitch to another.
    tone({ at = 0, length, from, to = from, volume, attack = 0.002, shape = 'sine' }: Tone) {
      const [begin, end] = [start + at, start + at + attack + length];
      const source = context.createOscillator();
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, begin);
      gain.gain.exponentialRampToValueAtTime(volume, begin + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      source.type = shape;
      source.frequency.setValueAtTime(from, begin);
      source.frequency.exponentialRampToValueAtTime(to, end);
      source.connect(gain).connect(output);
      source.start(begin);
      source.stop(end);
    },
  };
}
type Kit = ReturnType<typeof kit>;
/** Which recordings a sound needs, and how it uses them. */
type Recipe = [needs: string[], make: (use: Kit) => void];
const recipes = <Name extends string>(all: Record<Name, Recipe>) => all;

export const sounds = recipes({
  /* ---------- wood ---------- */
  /** A wooden button. */
  knock: [['knock'], ({ clip }) => clip('knock', { volume: 0.62 })],
  /** Small links. */
  tap: [['tap'], ({ clip }) => clip('tap', { volume: 0.42, rate: 1.3 })],
  /** A log lands on the fire, snaps, and both pieces bounce. It's still in the air when this starts, see Campfire. */
  log: [['log', 'knock', 'tap'], ({ clip }) => {
    clip('log', { at: 0.39, volume: 0.95, rate: 0.85 });
    // The crack.
    clip('tap', { at: 0.4, volume: 0.5, rate: 1.9 });
    clip('knock', { at: 0.415, volume: 0.4, rate: 1.75 });
    // The long piece comes down first, then the short one.
    clip('knock', { at: 0.64, volume: 0.32, rate: 0.75 });
    clip('knock', { at: 0.75, volume: 0.26, rate: 1.1 });
    clip('knock', { at: 0.92, volume: 0.12, rate: 1.15 });
  }],
  /** What's left of a log falls apart. */
  charcoal: [['grit'], ({ clip }) => {
    for (let i = 0; i < 5; i += 1) clip('grit', { at: i * 0.07 + between(0, 0.05), volume: between(0.05, 0.11), rate: between(0.8, 1.25) });
  }],
  /** The sign, leaning on its post. */
  creak: [['creak'], ({ clip }) => clip('creak', { volume: 0.4, rate: 0.85 })],

  /* ---------- paper ---------- */
  /** A signpost to another page. */
  page: [['knock', 'unfold'], ({ clip }) => {
    clip('knock', { volume: 0.55 });
    clip('unfold', { at: 0.05, volume: 0.32 });
  }],
  /** Going through the pile, one picture at a time. */
  slide: [['slide'], ({ clip }) => clip('slide', { volume: 0.5 })],
  /** Putting it back down. */
  putDown: [['place'], ({ clip }) => clip('place', { volume: 0.5 })],
  /** The table rearranging itself. */
  shuffle: [['shuffle'], ({ clip }) => clip('shuffle', { at: 0.06, volume: 0.36, rate: 1.1 })],
  /** A sticky note swinging. */
  flick: [['flick'], ({ clip }) => clip('flick', { volume: 0.2 })],
  /** Tape coming off the roll. */
  tape: [['tape'], ({ clip }) => clip('tape', { volume: 0.5, rate: 1.25 })],
  /** The rubber stamp for the postcard. */
  stamp: [['place', 'knock'], ({ clip }) => {
    clip('place', { volume: 0.7, rate: 0.85 });
    clip('knock', { at: 0.01, volume: 0.25, rate: 0.7 });
  }],

  /* ---------- picking up a project, by what it's made of ---------- */
  map: [['unfold'], ({ clip }) => {
    clip('unfold', { volume: 0.5, rate: 0.9 });
    clip('unfold', { at: 0.2, volume: 0.34, rate: 1.05 });
  }],
  cans: [['can'], ({ clip }) => {
    clip('can', { volume: 0.5 });
    clip('can', { at: 0.075, volume: 0.32, rate: 1.12 });
    clip('can', { at: 0.17, volume: 0.16, rate: 1.05 });
  }],
  window: [['latch'], ({ clip }) => clip('latch', { volume: 0.4, rate: 0.9 })],
  photo: [['slide', 'place'], ({ clip }) => {
    clip('slide', { volume: 0.36, rate: 1.1 });
    clip('place', { at: 0.13, volume: 0.22, rate: 1.2 });
  }],
  sticker: [['peel'], ({ clip }) => clip('peel', { volume: 0.46, rate: 1, to: 1.4 })],

  /* ---------- outside, and in the dirt ---------- */
  /** Walking through the grass. */
  rustle: [['grass'], ({ clip }) => {
    clip('grass', { volume: 0.32, rate: 0.85 });
    clip('grass', { at: 0.16, volume: 0.18, rate: 1.1 });
  }],
  /** Dirt landing on dirt. Scrolling sets this off by itself, so it's barely there. */
  crumble: [['grit'], ({ clip }) => {
    for (let i = 0; i < 7; i += 1) clip('grit', { at: between(0, 0.8), volume: between(0.025, 0.06), rate: between(0.6, 0.95) });
  }],
  /** Climbing back out. */
  climb: [['knock', 'step'], ({ clip }) => {
    clip('knock', { volume: 0.55 });
    for (let i = 0; i < 6; i += 1) clip('step', { at: 0.16 + i * 0.115, volume: 0.34 - i * 0.045, rate: 1 + i * 0.05 });
  }],
  /** Amber. Any of these notes sound fine together, so it can be played a bit. */
  chime: [[], ({ tone }) => {
    const note = pick([659, 784, 880, 1047, 1175, 1319]);
    tone({ length: 1.5, from: note, volume: 0.2 });
    tone({ length: 0.7, from: note * 2.76, volume: 0.07 });
    tone({ length: 0.3, from: note * 5.4, volume: 0.035 });
  }],
  /** The worm. */
  squish: [['squish'], ({ clip }) => {
    clip('squish', { volume: 0.5, rate: 1.1, to: 2.3 });
    clip('squish', { at: 0.11, volume: 0.4, rate: 2, to: 0.9 });
  }],
  dice: [['dice'], ({ clip }) => clip('dice', { volume: 0.75 })],
  /** The buried controller still works, apparently. */
  console: [['console'], ({ clip }) => clip('console', { volume: 0.42 })],
  /** Two ribs of a xylophone. */
  bone: [['tap'], ({ clip }) => {
    const low = pick([1.5, 1.68, 1.89]);
    clip('tap', { volume: 0.62, rate: low });
    clip('tap', { at: 0.1, volume: 0.42, rate: low * pick([1.12, 1.26, 1.5]) });
  }],
  stone: [['stone'], ({ clip }) => clip('stone', { volume: 0.62, rate: 1.15 })],

  /* ---------- the sound button itself ---------- */
  on: [['chip'], ({ clip }) => {
    clip('chip', { volume: 0.4, rate: 1 });
    clip('chip', { at: 0.07, volume: 0.5, rate: 1.35 });
  }],
  off: [['chip'], ({ clip }) => {
    clip('chip', { volume: 0.5, rate: 1.2 });
    clip('chip', { at: 0.07, volume: 0.35, rate: 0.85 });
  }],
});
export type Sound = keyof typeof sounds;

const volume = 0.5;
const storageKey = 'sounds';
/** A click that's still waiting for its recording after this long is better off silent. */
const tooLate = 600;
let live: { context: AudioContext; output: AudioNode } | undefined;
let sleepTimer = 0;

export const mix = (sound: Sound, context: BaseAudioContext, output: AudioNode) => sounds[sound][1](kit(context, output));

export const isMuted = () => document.documentElement.dataset.sounds === 'off';
const canPlay = () => !isMuted() && 'AudioContext' in window && navigator.userActivation?.hasBeenActive !== false;

/** Starts the sound up, or wakes it when it was paused. */
async function wake() {
  if (!live) {
    const context = new AudioContext();
    const output = context.createGain();
    output.gain.value = volume;
    output.connect(context.destination);
    live = { context, output };
  }
  window.clearTimeout(sleepTimer);
  if (live.context.state !== 'running') await live.context.resume();
  return live;
}
const sleep = () => void live?.context.suspend().catch(() => {});

export function setMuted(muted: boolean) {
  // The last thing you hear is the button.
  if (muted) {
    play('off');
    window.clearTimeout(sleepTimer);
    sleepTimer = window.setTimeout(sleep, 350);
    document.documentElement.dataset.sounds = 'off';
  } else {
    delete document.documentElement.dataset.sounds;
    play('on');
    loadEverything();
  }
  // Private windows can refuse to remember things. It still works for this visit.
  try {
    if (muted) localStorage.setItem(storageKey, 'off');
    else localStorage.removeItem(storageKey);
  } catch { /* nothing to do */ }
}

export async function play(sound: Sound) {
  if (!canPlay()) return;
  try {
    const [needs] = sounds[sound];
    const asked = performance.now();
    const awake = wake();
    await Promise.all(needs.map(load));
    if (needs.length && performance.now() - asked > tooLate) return;
    const { context, output } = await awake;
    mix(sound, context, output);
  } catch { /* no sound, then */ }
}

/* ---------- the fire, burning ---------- */
const fireSeconds = { rise: 1.2, burn: 9, fade: 9 };
/** The part of a loop that repeats. The rest is there so the ends always line up. */
const loopEdge = 0.2;
let bed: { fuel: GainNode; near: GainNode; sources: AudioBufferSourceNode[] } | undefined;
let distance = 1;

/** Crackles for a while and dies down again, with crickets behind it. Another log keeps it going. */
export async function burn() {
  if (!canPlay()) return;
  try {
    const awake = wake();
    await Promise.all([load('fire'), load('crickets')]);
    const { context, output } = await awake;
    if (isMuted()) return;
    if (!bed) {
      const [fuel, near] = [context.createGain(), context.createGain()];
      fuel.gain.value = 0;
      near.gain.value = distance;
      fuel.connect(near).connect(output);
      const sources = [['fire', 0.3], ['crickets', 0.09]].flatMap(([name, loudness]) => {
        const buffer = pickTake(name as string);
        if (!buffer) return [];
        const [source, gain] = [context.createBufferSource(), context.createGain()];
        source.buffer = buffer;
        source.loop = true;
        source.loopStart = loopEdge;
        source.loopEnd = buffer.duration - loopEdge;
        gain.gain.value = loudness as number;
        source.connect(gain).connect(fuel);
        source.start(0, between(loopEdge, source.loopEnd));
        return source;
      });
      const mine = { fuel, near, sources };
      bed = mine;
      sources[0]?.addEventListener('ended', () => {
        near.disconnect();
        if (bed === mine) bed = undefined;
      });
    }
    const { gain } = bed.fuel;
    const now = context.currentTime;
    const { rise, burn: hold, fade } = fireSeconds;
    const from = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(from, now);
    gain.linearRampToValueAtTime(1, now + rise);
    gain.setValueAtTime(1, now + rise + hold);
    gain.linearRampToValueAtTime(0, now + rise + hold + fade);
    // Asking again moves the end, so a new log puts it off.
    bed.sources.forEach((source) => source.stop(now + rise + hold + fade + 0.1));
  } catch { /* no sound, then */ }
}

/** How much of the fire is in view, from 0 to 1. It gets quieter as you head underground. */
export function setDistance(inView: number) {
  distance = inView;
  if (live && bed) bed.near.gain.setTargetAtTime(inView, live.context.currentTime, 0.25);
}

// Nobody wants to go looking for the tab that's crackling.
document.addEventListener('visibilitychange', () => {
  if (!live || isMuted()) return;
  if (document.hidden) sleep();
  else live.context.resume().catch(() => {});
});

// The first few are fetched once the page has settled, and the rest as soon as someone moves, so
// they're there by the time they click. Nobody who turned the sounds off downloads any.
const whenIdle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 600));
const first = ['log', 'knock', 'tap', 'unfold'];
const signsOfLife = ['pointermove', 'pointerdown', 'keydown', 'scroll'];
const canFetch = () => 'AudioContext' in window && !isMuted();
// A busy page might not have a quiet moment for a while, so it doesn't wait forever.
const fetchFirst = () => whenIdle(() => {
  if (canFetch()) first.forEach(load);
}, { timeout: 400 });
function fetchRest() {
  signsOfLife.forEach((type) => window.removeEventListener(type, fetchRest));
  if (!canFetch()) return;
  // Still at the front of the queue if they weren't there yet.
  first.forEach(load);
  loadEverything();
}
if (document.readyState === 'complete') fetchFirst();
else window.addEventListener('load', fetchFirst, { once: true });
signsOfLife.forEach((type) => window.addEventListener(type, fetchRest, { passive: true }));
