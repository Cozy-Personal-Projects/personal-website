// What day it is for whoever is visiting, and what that changes on the page.

export type Holiday = 'halloween' | 'christmas' | 'newyear' | 'none';

/**
 * Today's date and holiday. For trying things out, `?holiday=christmas` picks a holiday and
 * `?date=2027-06-01` pretends it's another day.
 *
 * Base.astro also copies this function into the top of every page, so the sky has the right colour
 * from the start. That's why it can't use anything from outside itself.
 */
export function readCalendar(search: string, now: Date): { date: Date; holiday: Holiday } {
  const asked = new URLSearchParams(search);
  const pretend = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(asked.get('date') || '');
  const date = pretend ? new Date(Number(pretend[1]), Number(pretend[2]) - 1, Number(pretend[3]), 12) : now;
  // October 25 becomes 1025, so days can be compared as plain numbers.
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  let holiday: Holiday = 'none';
  if (day >= 1025 && day <= 1101) holiday = 'halloween';
  else if (day >= 1220 && day <= 1226) holiday = 'christmas';
  else if (day >= 1231 || day <= 102) holiday = 'newyear';
  const name = (asked.get('holiday') || '').toLowerCase().replace(/[^a-z]/g, '').replace(/^newyears.*/, 'newyear');
  if (name === 'halloween' || name === 'christmas' || name === 'newyear' || name === 'none') holiday = name;
  return { date, holiday };
}

/** The age on a date, going up by one every June 1st. `years` is the age reached in June of `since`. */
export function ageOn(date: Date, { years, since }: { years: number; since: number }) {
  const hadBirthday = date.getMonth() >= 5;
  return years + date.getFullYear() - since - (hadBirthday ? 0 : 1);
}

/** Which year is being celebrated: on December 31 it's already the next one. */
export const newYearOn = (date: Date) => date.getFullYear() + (date.getMonth() === 11 ? 1 : 0);
