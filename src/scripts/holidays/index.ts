// Dresses up the night sky on holidays. Every holiday is its own file that's only downloaded while
// it's on, so the rest of the year this costs next to nothing.
//
// To try one, add `?holiday=halloween`, `?holiday=christmas`, `?holiday=newyear` or `?holiday=none` to
// the address, or type `holiday('christmas')` in the console. `holiday()` goes back to today.
import { readCalendar, type Holiday } from '../../utils/calendar';
import { setStage, type Scene } from './stage';

declare global {
  interface Window {
    holiday: (name?: string) => string;
    showAge?: (date?: Date) => void;
  }
}

const scenes: Record<Exclude<Holiday, 'none'>, () => Promise<{ default: Scene }>> = {
  halloween: () => import('./halloween'),
  christmas: () => import('./christmas'),
  newyear: () => import('./newyear'),
};

const hero = document.querySelector<HTMLElement>('.hero');
let current: Holiday = 'none';
let takeDown = () => {};
/** Set from the console. */
let asked: string | undefined;

async function show(holiday: Holiday, date: Date) {
  document.documentElement.dataset.holiday = holiday;
  // Story pages have no sky.
  if (holiday === current || !hero) return;
  takeDown();
  takeDown = () => {};
  current = holiday;
  if (holiday === 'none') return;
  try {
    const { default: scene } = await scenes[holiday]();
    // Someone may have picked another one in the meantime.
    if (current === holiday) takeDown = setStage(hero, scene, date);
  } catch {
    // Only decoration, so the page is fine without it. The next check tries again.
    current = 'none';
  }
}

function check() {
  const search = asked === undefined ? window.location.search : `?holiday=${encodeURIComponent(asked)}`;
  const { date, holiday } = readCalendar(search, new Date());
  window.showAge?.(date);
  show(holiday, date);
  return holiday;
}

window.holiday = (name) => {
  asked = name;
  return `showing: ${check()}`;
};

// A page that stays open notices when the day changes.
function waitForMidnight() {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  window.setTimeout(() => { check(); waitForMidnight(); }, midnight.getTime() - now.getTime());
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });

check();
waitForMidnight();
