// Every sound on the site, made from bits of noise and tone as it plays, so there are no files to
// load. Browsers only allow sound once someone has clicked something, so nothing plays before that.

interface Burst { at?: number; length: number; from: number; to?: number; volume: number; attack?: number; filter?: BiquadFilterType; sharpness?: number }
interface Tone { at?: number; length: number; from: number; to?: number; volume: number; attack?: number; shape?: OscillatorType }

const between = (low: number, high: number) => low + Math.random() * (high - low);
const pick = <T>(options: T[]) => options[Math.floor(Math.random() * options.length)];
const several = (count: number, make: (i: number) => void) => Array.from({ length: count }, (_, i) => make(i));

/** Builds the two ingredients, playing into `output`. */
function kit(context: BaseAudioContext, output: AudioNode, hiss: AudioBuffer) {
  const start = context.currentTime + 0.005;

  const fade = ({ at = 0, length, volume, attack = 0.002 }: Burst | Tone) => {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start + at);
    gain.gain.exponentialRampToValueAtTime(volume, start + at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + at + attack + length);
    gain.connect(output);
    return { gain, begin: start + at, end: start + at + attack + length };
  };

  return {
    // Filtered noise: scrapes, rustles and crackles.
    burst(options: Burst) {
      const { from, to = from, filter = 'bandpass', sharpness = 1 } = options;
      const { gain, begin, end } = fade(options);
      const source = context.createBufferSource();
      const tint = context.createBiquadFilter();
      source.buffer = hiss;
      source.loop = true;
      tint.type = filter;
      tint.Q.value = sharpness;
      tint.frequency.setValueAtTime(from, begin);
      tint.frequency.exponentialRampToValueAtTime(to, end);
      source.connect(tint).connect(gain);
      source.start(begin, Math.random() * 0.9);
      source.stop(end);
    },
    // A plain note, sliding from one pitch to another: thuds, knocks and chimes.
    tone(options: Tone) {
      const { from, to = from, shape = 'sine' } = options;
      const { gain, begin, end } = fade(options);
      const source = context.createOscillator();
      source.type = shape;
      source.frequency.setValueAtTime(from, begin);
      source.frequency.exponentialRampToValueAtTime(to, end);
      source.connect(gain);
      source.start(begin);
      source.stop(end);
    },
  };
}
type Kit = ReturnType<typeof kit>;

// Slightly different every time, so clicking around doesn't sound like a machine.
const knockOn = ({ burst, tone }: Kit, pitch: number, volume: number, at = 0) => {
  const real = pitch * between(0.94, 1.06);
  tone({ at, length: 0.09, from: real, to: real * 0.65, volume });
  tone({ at, length: 0.035, from: real * 2.4, to: real * 1.9, volume: volume * 0.35, shape: 'triangle' });
  burst({ at, length: 0.018, from: real * 6, volume: volume * 0.6 });
};

export const sounds = {
  /** A wooden button. */
  knock: (use: Kit) => knockOn(use, 210, 0.5),
  /** Small links. */
  tap: (use: Kit) => knockOn(use, 430, 0.24),
  /** A log lands on the fire, which flares up and spits. */
  log: (use: Kit) => {
    knockOn(use, 120, 0.7);
    knockOn(use, 165, 0.35, 0.09);
    use.burst({ at: 0.05, length: 1.2, from: 260, to: 620, volume: 0.42, attack: 0.28, filter: 'lowpass' });
    several(20, () => use.burst({
      at: 0.12 + 1.7 * Math.random() ** 1.6, length: between(0.006, 0.022), from: between(1600, 5200), volume: between(0.12, 0.5), sharpness: 1.5,
    }));
  },
  /** Picking up a print. */
  paper: ({ burst }: Kit) => {
    burst({ length: 0.13, from: 1900, to: 4600, volume: 0.6, attack: 0.05, sharpness: 0.7 });
    burst({ at: 0.09, length: 0.07, from: 5200, to: 3000, volume: 0.34, attack: 0.02 });
  },
  /** Putting it back down. */
  paperDown: ({ burst, tone }: Kit) => {
    burst({ length: 0.12, from: 4200, to: 1500, volume: 0.48, attack: 0.03, sharpness: 0.7 });
    tone({ at: 0.11, length: 0.06, from: 150, to: 95, volume: 0.3 });
  },
  /** Tape coming off the roll. */
  tape: ({ burst }: Kit) => {
    several(24, (i) => burst({ at: i * 0.011 + between(0, 0.004), length: 0.009, from: 1700 + i * 95, volume: between(0.7, 1.4), sharpness: 1.4 }));
  },
  /** A sticky note swinging. */
  flick: ({ burst }: Kit) => burst({ length: 0.05, from: 3000, to: 2000, volume: 0.3, attack: 0.012 }),
  /** Dirt falling off the roots. */
  crumble: ({ burst }: Kit) => {
    several(18, () => burst({ at: between(0, 0.85), length: between(0.02, 0.05), from: between(320, 1100), volume: between(0.3, 0.75), sharpness: 0.9 }));
  },
  /** Amber. Any of these notes sound fine together, so it can be played a bit. */
  chime: ({ tone }: Kit) => {
    const note = pick([659, 784, 880, 1047, 1175, 1319]);
    tone({ length: 1.5, from: note, volume: 0.2 });
    tone({ length: 0.7, from: note * 2.76, volume: 0.07 });
    tone({ length: 0.3, from: note * 5.4, volume: 0.035 });
  },
  /** The worm. */
  squish: ({ tone, burst }: Kit) => {
    tone({ length: 0.07, from: 240, to: 560, volume: 0.25 });
    tone({ at: 0.08, length: 0.09, from: 480, to: 190, volume: 0.22 });
    burst({ length: 0.1, from: 700, to: 1500, volume: 0.09, sharpness: 3 });
  },
  dice: (use: Kit) => [0, 0.07, 0.15, 0.21].forEach((at, i) => knockOn(use, 620, 0.34 - i * 0.06, at)),
  /** The buried controller still works, apparently. */
  beep: ({ tone }: Kit) => {
    tone({ length: 0.07, from: 523, volume: 0.12, shape: 'square' });
    tone({ at: 0.08, length: 0.13, from: 784, volume: 0.12, shape: 'square' });
  },
  bone: (use: Kit) => { knockOn(use, 540, 0.3); knockOn(use, 610, 0.2, 0.1); },
  stone: (use: Kit) => knockOn(use, 330, 0.38),
};
export type Sound = keyof typeof sounds;

const volume = 0.5;
const storageKey = 'sounds';
let live: { context: AudioContext; output: AudioNode; hiss: AudioBuffer } | undefined;

export function makeHiss(context: BaseAudioContext) {
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  buffer.getChannelData(0).forEach((_, i, samples) => (samples[i] = Math.random() * 2 - 1));
  return buffer;
}

export const mix = (sound: Sound, context: BaseAudioContext, output: AudioNode, hiss: AudioBuffer) => {
  sounds[sound](kit(context, output, hiss));
};

export const isMuted = () => document.documentElement.dataset.sounds === 'off';

export function setMuted(muted: boolean) {
  if (muted) document.documentElement.dataset.sounds = 'off';
  else delete document.documentElement.dataset.sounds;
  // Private windows can refuse to remember things. It still works for this visit.
  try {
    if (muted) localStorage.setItem(storageKey, 'off');
    else localStorage.removeItem(storageKey);
  } catch { /* nothing to do */ }
}

export function play(sound: Sound) {
  if (isMuted() || !('AudioContext' in window) || navigator.userActivation?.hasBeenActive === false) return;
  if (!live) {
    const context = new AudioContext();
    const output = context.createGain();
    output.gain.value = volume;
    output.connect(context.destination);
    live = { context, output, hiss: makeHiss(context) };
  }
  const { context, output, hiss } = live;
  if (context.state === 'running') mix(sound, context, output, hiss);
  else context.resume().then(() => mix(sound, context, output, hiss), () => {});
}
