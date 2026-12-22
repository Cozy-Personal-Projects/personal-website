// The gallery gives everything in a row the same height. For that it has to know how each object
// grows: its height is always `width / ratio + extra`, where `extra` is the part that doesn't
// scale, like a window's title bar. The numbers come from the borders and padding in artifacts.css.
type Look = 'window' | 'map' | 'cans' | 'photo' | 'sticker';

export function artShape(look: Look, imageRatio: number) {
  // Four cans take up 82% of the shelf, and each is a bit taller than its label.
  if (look === 'cans') return { ratio: 2.47, extra: 14 };
  // Photo prints are always cropped to 4 by 4.4, with a wide white edge at the bottom.
  if (look === 'photo') return { ratio: 4 / 4.4, extra: 58 - 24 * 1.1 };
  if (look === 'window') return { ratio: imageRatio, extra: 34 - 4 / imageRatio };
  if (look === 'sticker') return { ratio: imageRatio, extra: 16 - 16 / imageRatio };
  return { ratio: imageRatio, extra: 0 };
}
