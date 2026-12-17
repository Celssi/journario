import { describe, expect, it } from 'vitest';

import { asFirestoreDate } from './firestoreDate';

describe('asFirestoreDate', () => {
  it('returns the same Date instance', () => {
    const date = new Date('2026-11-27T12:00:00.000Z');
    expect(asFirestoreDate(date)).toBe(date);
  });

  it('calls toDate on Timestamp-like objects', () => {
    const date = new Date('2026-11-27T08:00:00.000Z');
    expect(asFirestoreDate({ toDate: () => date })).toBe(date);
  });

  it('returns null for missing values', () => {
    expect(asFirestoreDate(null)).toBeNull();
    expect(asFirestoreDate(undefined)).toBeNull();
    expect(asFirestoreDate('')).toBeNull();
    expect(asFirestoreDate(0)).toBeNull();
  });

  it('returns null for strings and numbers (reminder route behavior)', () => {
    expect(asFirestoreDate('2026-11-27')).toBeNull();
    expect(asFirestoreDate(1_700_000_000_000)).toBeNull();
  });
});
