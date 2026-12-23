# Sounds

Every recording here is public domain (CC0 1.0), so none of them need a credit. Here's where they came
from anyway. They've been trimmed, lightly equalised, and brought to the same loudness.

| Files | Made from | By |
| --- | --- | --- |
| `knock`, `tap` | [Impact Sounds](https://kenney.nl/assets/impact-sounds): `impactWood_medium`, `impactWood_light` | Kenney |
| `log`, `can` | Impact Sounds: `impactPlank_medium`, `impactTin_medium` | Kenney |
| `grit`, `stone`, `squish` | Impact Sounds: `footstep_snow`, `impactMining`, `impactPunch_medium` | Kenney |
| `unfold`, `flick` | [RPG Audio](https://kenney.nl/assets/rpg-audio): `bookFlip`, `handleSmallLeather2`, `cloth4` | Kenney |
| `place`, `latch`, `creak`, `step` | RPG Audio: `bookPlace`, `metalLatch`, `metalClick`, `creak`, `footstep` | Kenney |
| `slide`, `shuffle`, `peel`, `tape` | [Casino Audio](https://kenney.nl/assets/casino-audio): `cardSlide`, `cardShove`, `cardTakeOutPackage`, `cardOpenPackage` | Kenney |
| `dice`, `chip` | Casino Audio: `diceThrow`, `chipLay3` | Kenney |
| `console` | [Music Jingles](https://kenney.nl/assets/music-jingles): `jingles_NES` 03, 05, 08 and 09 | Kenney |
| `fire` | [Fireplace Sound loop](https://opengameart.org/content/fireplace-sound-loop) | PagDev |
| `crickets` | [Crickets Ambient Noise](https://opengameart.org/content/crickets-ambient-noise-loopable) | Wolfgang_ |
| `grass` | [Fantozzi's Footsteps](https://opengameart.org/content/fantozzis-footsteps-grasssand-stone) | Fantozzi |

The amber isn't a recording. `src/scripts/sounds.ts` plays it note by note.

## Changing one

Files that share a name and end in a number are takes of the same sound, and a different one plays each
time. Swap a file to change it, or add `knock-5.mp3` to get another take. `fire` and `crickets` loop
between 0.2 seconds in and 0.2 seconds before the end, so those parts have to match.
