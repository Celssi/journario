import { describe, expect, it } from 'vitest';

import { formatLocaleDate, toDateLocale } from './dateLocale';

describe('toDateLocale', () => {
  it('maps Finnish UI language to fi-FI', () => {
    expect(toDateLocale('fi')).toBe('fi-FI');
    expect(toDateLocale('fi-FI')).toBe('fi-FI');
  });

  it('falls back to en-US for other languages', () => {
    expect(toDateLocale('en')).toBe('en-US');
    expect(toDateLocale(undefined)).toBe('en-US');
  });
});

describe('formatLocaleDate', () => {
  const date = new Date(2025, 2, 31);

  it('formats a date with the Finnish locale', () => {
    expect(formatLocaleDate(date, 'fi')).toBe('31.3.2025');
  });

  it('formats a date with the US locale', () => {
    expect(formatLocaleDate(date, 'en')).toBe('3/31/2025');
  });
});
