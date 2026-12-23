// Loads the recordings in src/assets/sounds. `knock-1.mp3` and `knock-2.mp3` are takes of `knock`.
const files = import.meta.glob<string>('../assets/sounds/*.mp3', { eager: true, query: '?url&no-inline', import: 'default' });

const takes = new Map<string, string[]>();
Object.entries(files).forEach(([path, url]) => {
  const name = path.replace(/^.*\/|(-\d+)?\.mp3$/g, '');
  takes.set(name, [...(takes.get(name) ?? []), url]);
});

/** Recordings that are ready to play. */
const ready = new Map<string, AudioBuffer[]>();
const loading = new Map<string, Promise<void>>();
const last = new Map<string, number>();
let decoder: OfflineAudioContext | undefined;

async function fetchTake(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  // This kind of context can decode before anyone has clicked anything.
  decoder ??= new OfflineAudioContext(1, 1, 44100);
  return decoder.decodeAudioData(await response.arrayBuffer());
}

export function load(name: string) {
  let request = loading.get(name);
  if (!request) {
    request = Promise.all((takes.get(name) ?? []).map(fetchTake)).then(
      (buffers) => void ready.set(name, buffers),
      // A missing sound isn't worth breaking anything over. The next click tries again.
      () => void loading.delete(name),
    );
    loading.set(name, request);
  }
  return request;
}

export const loadEverything = () => [...takes.keys()].filter((name) => name !== 'fire' && name !== 'crickets').forEach(load);

/** Any take except the one that played last. */
export function pickTake(name: string) {
  const buffers = ready.get(name);
  if (!buffers?.length) return undefined;
  const previous = last.get(name);
  let index = Math.floor(Math.random() * buffers.length);
  if (index === previous) index = (index + 1) % buffers.length;
  last.set(name, index);
  return buffers[index];
}
