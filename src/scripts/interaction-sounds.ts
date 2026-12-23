// Sounds for things that turn up all over the site, and for everything that reacts to a poke: what's
// buried in the dirt, the sign, the stamp, the photo and the grass. The fire, the image viewer, the
// roots, the filters and the copy buttons play their own.
import { isMuted, play, setMuted, type Sound } from './sounds';

/** By `data-poke`. */
const pokeSounds: Record<string, Sound> = {
  worm: 'squish', game: 'dice', controller: 'console', bone: 'bone', fossil: 'stone', amber: 'chime',
  sign: 'creak', stamp: 'stamp', photo: 'flick',
};
/** The empty parts of a section. Clicks land here when there's scenery behind them. */
const emptyParts = '.section, .wrap, .section-head, .pieces, .story, .story-head, .story-text, .story-art, .closeups';
const meadowParts = '.hero, .hero-inner, .intro, .camp, .campfire';
const isStill = window.matchMedia('(prefers-reduced-motion: reduce)');
const buried = Array.from(document.querySelectorAll<SVGElement>('.buried'));
const meadow = document.querySelector<SVGElement>('.grass');

function findBuried(target: Element, { clientX: x, clientY: y }: MouseEvent) {
  if (!target.matches(emptyParts)) return undefined;
  return buried.find((thing) => {
    const { left, right, top, bottom } = thing.getBoundingClientRect();
    return x > left && x < right && y > top && y < bottom;
  });
}

function poke(thing: HTMLElement | SVGElement) {
  const sound = pokeSounds[thing.dataset.poke ?? ''];
  if (!sound) return;
  play(sound);
  thing.classList.remove('is-poked');
  // Reading the size makes the browser notice, so poking it again restarts the wobble.
  thing.getBoundingClientRect();
  thing.classList.add('is-poked');
}

/** Brushes the grass around a point, closest blades first. */
function brush({ clientX: x, clientY: y }: MouseEvent) {
  play('rustle');
  if (isStill.matches) return;
  meadow?.querySelectorAll('.sway').forEach((blade) => {
    const box = blade.getBoundingClientRect();
    const away = Math.hypot(box.left + box.width / 2 - x, box.bottom - y);
    if (away > 190) return;
    const lean = (box.left + box.width / 2 < x ? 1 : -1) * 34 * (1 - away / 260);
    blade.animate(
      [{ transform: 'none' }, { transform: `skewX(${lean}deg)`, offset: 0.2 }, { transform: `skewX(${-lean * 0.5}deg)`, offset: 0.5 }, { transform: `skewX(${lean * 0.2}deg)`, offset: 0.75 }, { transform: 'none' }],
      { duration: 900, delay: away * 0.8, easing: 'ease-out' },
    );
  });
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const { target } = event;

  if (target.closest('.sound-toggle')) {
    setMuted(!isMuted());
  } else if (target.closest('.thumb, .copy, .fire, dialog')) {
    return;
  } else if (target.closest('.footer .btn, .foot-name')) {
    play('climb');
  } else if (target.closest('.btn')) {
    play(target.closest('.btn[href^="/"]') ? 'page' : 'knock');
  } else if (target.closest('a')) {
    play('tap');
  } else {
    const thing = target.closest<HTMLElement>('[data-poke]') ?? findBuried(target, event);
    // Selecting text on the sign isn't a poke.
    const isSelecting = thing?.dataset.poke === 'sign' && Boolean(window.getSelection()?.toString());
    if (thing && !isSelecting) poke(thing);
    else if (!thing && meadow && target.matches(meadowParts) && event.clientY > meadow.getBoundingClientRect().top + 290) brush(event);
  }
});

// Pictures stay where they are when you drag them by accident. In the image viewer you still can.
document.addEventListener('dragstart', (event) => {
  if (event.target instanceof Element && !event.target.closest('dialog') && event.target.closest('img, svg, .btn, .logo, .foot-name')) event.preventDefault();
});

document.querySelectorAll('.notes > div').forEach((note) => note.addEventListener('pointerenter', (event) => {
  if ((event as PointerEvent).pointerType === 'mouse') play('flick');
}));

// Buried things sit behind the page and can't set a cursor themselves.
if (buried.length) {
  let frame = 0;
  let isOver = false;
  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const found = event.target instanceof Element && Boolean(findBuried(event.target, event));
      if (found === isOver) return;
      isOver = found;
      document.documentElement.classList.toggle('is-over-buried', found);
    });
  }, { passive: true });
}
