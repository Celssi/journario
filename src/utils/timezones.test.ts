import { describe, expect, it } from 'vitest';

import { filterTimezones, timezoneLabel } from './timezones';

describe('timezones', () => {
  it('labels zones with their offset', () => {
    expect(timezoneLabel('Europe/Helsinki', new Date('2026-01-15T12:00:00Z'))).toBe(
      'Europe/Helsinki (UTC+2)'
    );
    expect(timezoneLabel('America/New_York', new Date('2026-07-15T12:00:00Z'))).toBe(
      'America/New York (UTC-4)'
    );
    expect(timezoneLabel('UTC')).toBe('UTC');
  });

  it('filters case-insensitively and treats spaces as underscores', () => {
    const zones = ['Europe/Helsinki', 'America/New_York', 'Asia/Tokyo'];
    expect(filterTimezones(zones, 'helsin')).toEqual(['Europe/Helsinki']);
    expect(filterTimezones(zones, 'new york')).toEqual(['America/New_York']);
    expect(filterTimezones(zones, '  ')).toEqual(zones);
  });
});
