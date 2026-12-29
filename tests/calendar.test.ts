import { describe, expect, test } from 'vitest';
import { identity } from '../src/config/site';
import { ageOn, newYearOn, readCalendar } from '../src/utils/calendar';

const on = (year: number, month: number, day: number, hour = 12) => new Date(year, month - 1, day, hour);
const holidayOn = (date: Date) => readCalendar('', date).holiday;

describe('age', () => {
  test.each([
    [on(2026, 12, 29), 17], [on(2027, 1, 1), 17], [on(2027, 5, 31, 23), 17],
    [on(2027, 6, 1, 0), 18], [on(2027, 12, 31), 18], [on(2028, 6, 1), 19],
  ])('on %s it is %i', (date, age) => expect(ageOn(date, identity.age)).toBe(age));
});

describe('holidays', () => {
  test.each([
    [on(2026, 10, 24, 23), 'none'], [on(2026, 10, 25, 0), 'halloween'], [on(2026, 10, 31), 'halloween'], [on(2026, 11, 1, 23), 'halloween'], [on(2026, 11, 2, 0), 'none'],
    [on(2026, 12, 19, 23), 'none'], [on(2026, 12, 20, 0), 'christmas'], [on(2026, 12, 25), 'christmas'], [on(2026, 12, 26, 23), 'christmas'], [on(2026, 12, 27, 0), 'none'],
    [on(2026, 12, 30, 23), 'none'], [on(2026, 12, 31, 0), 'newyear'], [on(2027, 1, 1), 'newyear'], [on(2027, 1, 2, 23), 'newyear'], [on(2027, 1, 3, 0), 'none'],
    [on(2027, 6, 1), 'none'],
  ])('on %s it is %s', (date, holiday) => expect(holidayOn(date)).toBe(holiday));

  test('December 31 already celebrates the next year', () => {
    expect(newYearOn(on(2026, 12, 31))).toBe(2027);
    expect(newYearOn(on(2027, 1, 1))).toBe(2027);
  });
});

describe('previews', () => {
  const today = on(2026, 12, 29);
  test.each([
    ['?holiday=christmas', 'christmas'], ['?holiday=Halloween', 'halloween'], ['?holiday=new-years', 'newyear'], ['?holiday=newyear', 'newyear'],
    ['?date=2026-10-31', 'halloween'], ['?date=2026-12-25&holiday=none', 'none'], ['?holiday=easter', 'none'], ['?date=nonsense', 'none'], ['', 'none'],
  ])('%s shows %s', (search, holiday) => expect(readCalendar(search, today).holiday).toBe(holiday));

  test('without a preview, the real date is used', () => expect(readCalendar('', today).date).toBe(today));
});
