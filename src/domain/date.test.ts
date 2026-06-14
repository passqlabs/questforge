import { describe, it, expect } from 'vitest';
import { diffDays, dayOfWeek, dayOfYear } from './date';

describe('diffDays', () => {
  it('returns 1 for consecutive days', () => {
    expect(diffDays('2026-06-03', '2026-06-02')).toBe(1);
  });
  it('returns 0 for the same day', () => {
    expect(diffDays('2026-06-03', '2026-06-03')).toBe(0);
  });
  it('returns 2 across a one-day gap', () => {
    expect(diffDays('2026-06-04', '2026-06-02')).toBe(2);
  });
  it('handles month boundaries', () => {
    expect(diffDays('2026-07-01', '2026-06-30')).toBe(1);
  });
});

describe('dayOfWeek', () => {
  it('returns 0 for Sunday', () => {
    expect(dayOfWeek('2026-06-07')).toBe(0); // 2026-06-07 is a Sunday
  });
  it('returns 1 for Monday', () => {
    expect(dayOfWeek('2026-06-01')).toBe(1); // 2026-06-01 is a Monday
  });
});

describe('dayOfYear', () => {
  it('returns 0 for Jan 1', () => {
    expect(dayOfYear('2026-01-01')).toBe(0);
  });
  it('returns 31 for Feb 1', () => {
    expect(dayOfYear('2026-02-01')).toBe(31);
  });
  it('handles leap years (2028-03-01 is day 60, 0-based)', () => {
    expect(dayOfYear('2028-03-01')).toBe(60);
  });
});
