import { describe, expect, it } from 'vitest';

import { normalizeLanguage, resolveRequestLanguage } from './language';

describe('resolveRequestLanguage', () => {
  it('prefers the cookie', () => {
    expect(resolveRequestLanguage('fi', 'en-US,en')).toBe('fi');
    expect(resolveRequestLanguage('en', 'fi-FI')).toBe('en');
  });

  it('falls back to the first supported Accept-Language entry', () => {
    expect(resolveRequestLanguage(null, 'sv-SE,fi;q=0.8,en;q=0.5')).toBe('fi');
    expect(resolveRequestLanguage(undefined, 'de-DE')).toBe('en');
    expect(resolveRequestLanguage(undefined, undefined)).toBe('en');
  });

  it('normalizes regional codes', () => {
    expect(normalizeLanguage('fi-FI')).toBe('fi');
    expect(normalizeLanguage('en-GB')).toBe('en');
  });
});
