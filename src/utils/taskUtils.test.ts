import { describe, expect, it } from 'vitest';

import { formatTime } from './taskUtils';

describe('formatTime', () => {
  it('returns empty string for missing input', () => {
    expect(formatTime()).toBe('');
    expect(formatTime('')).toBe('');
  });

  it('formats HH:mm to a localized time string', () => {
    const out = formatTime('14:30');
    expect(out.length).toBeGreaterThan(0);
    expect(out).not.toBe('14:30');
  });
});
