// Sounds for things that turn up all over the site, and for the things buried in the dirt. The
// fire, the image viewer, the roots and the copy buttons play their own.
import { isMuted, play, setMuted, type Sound } from './sounds';

const buriedSounds: Record<string, Sound> = {
  worm: 'squish', game: 'dice', controller: 'beep', bone: 'bone', fossil: 'stone', amber: 'chime',
};

// Buried things sit behind the page, so clicks land on the empty parts of the section in front.
function findBuried({ clientX: x, clientY: y }: MouseEvent) {
  return Array.from(document.querySelectorAll<SVGElement>('.buried')).find((thing) => {
    const { left, right, top, bottom } = thing.getBoundingClientRect();
    return x > left && x < right && y > top && y < bottom;
  });
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const { target } = event;

  if (target.closest('.sound-toggle')) {
    setMuted(!isMuted());
    play('knock');
  } else if (target.closest('.thumb, .copy, .fire, dialog')) {
    return;
  } else if (target.closest('.btn')) {
    play('knock');
  } else if (target.closest('a')) {
    play('tap');
  } else if (target.matches('.section, .wrap, .section-head, .pieces')) {
    const thing = findBuried(event);
    const name = Object.keys(buriedSounds).find((key) => thing?.classList.contains(key));
    if (!thing || !name) return;
    play(buriedSounds[name]);
    thing.classList.remove('is-poked');
    // Reading the size makes the browser notice, so poking it again restarts the wobble.
    thing.getBoundingClientRect();
    thing.classList.add('is-poked');
  }
});

document.querySelectorAll('.notes > div').forEach((note) => note.addEventListener('pointerenter', (event) => {
  if ((event as PointerEvent).pointerType === 'mouse') play('flick');
}));
