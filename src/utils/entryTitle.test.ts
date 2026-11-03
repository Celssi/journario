import { describe, expect, it } from 'vitest';

import { isAutoDateTitle, resolveEntryTitle } from './entryTitle';

describe('resolveEntryTitle', () => {
  const date = new Date(2026, 9, 27, 12, 0, 0);

  it('keeps a typed title', () => {
    expect(resolveEntryTitle('  Hello ', date, 'fi')).toBe('Hello');
  });

  it('falls back to the entry date when the title is cleared', () => {
    expect(resolveEntryTitle('', date, 'fi')).toBe('27.10.2026');
    expect(resolveEntryTitle('   ', date, 'en')).toBe('Oct 27, 2026');
  });
});

describe('isAutoDateTitle', () => {
  const date = new Date(2026, 9, 27, 12, 0, 0);

  it('detects date titles', () => {
    expect(isAutoDateTitle('27.10.2026', date)).toBe(true);
    expect(isAutoDateTitle('Tiistai 27.10.2026', date)).toBe(true);
    expect(isAutoDateTitle('Oct 27, 2026', date)).toBe(true);
  });

  it('ignores real titles', () => {
    expect(isAutoDateTitle('Kiitollisuus', date)).toBe(false);
    expect(isAutoDateTitle('', date)).toBe(false);
  });
});
