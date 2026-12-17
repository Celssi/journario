import { describe, expect, it } from 'vitest';

import { formatLocalDateKey, toNoonTimestamp } from './journalUtils';

function noonOn(dateKey: string): Date {
  const timestamp = toNoonTimestamp(dateKey);
  expect(timestamp).toBeInstanceOf(Date);
  return timestamp as Date;
}

describe('toNoonTimestamp', () => {
  it('builds a noon-local timestamp on the same calendar day', () => {
    const timestamp = toNoonTimestamp('2026-10-27');

    expect(timestamp).toBeInstanceOf(Date);
    expect(timestamp?.getFullYear()).toBe(2026);
    expect(timestamp?.getMonth()).toBe(9); // October
    expect(timestamp?.getDate()).toBe(27);
    expect(timestamp?.getHours()).toBe(12);
    expect(timestamp?.getMinutes()).toBe(0);
    expect(timestamp?.getSeconds()).toBe(0);
  });

  it('keeps entries grouped on the chosen calendar day', () => {
    expect(formatLocalDateKey(noonOn('2026-02-28'))).toBe('2026-02-28');
    expect(formatLocalDateKey(noonOn('2026-12-31'))).toBe('2026-12-31');
    // A noon timestamp never rolls a late-evening entry into the next day.
    expect(formatLocalDateKey(noonOn('2026-01-01'))).toBe('2026-01-01');
  });

  it('returns null for empty or invalid input', () => {
    expect(toNoonTimestamp('')).toBeNull();
    expect(toNoonTimestamp(undefined)).toBeNull();
    expect(toNoonTimestamp(null)).toBeNull();
    expect(toNoonTimestamp('   ')).toBeNull();
    expect(toNoonTimestamp('not-a-date')).toBeNull();
  });
});
