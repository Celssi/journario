import { describe, expect, it } from 'vitest';

import { isAutoDateTitle, resolveEntryTitle, retitledEntryTitle } from './entryTitle';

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

describe('retitledEntryTitle', () => {
  const originalDay = new Date(2026, 9, 27, 12, 0, 0); // 27.10.2026
  const newDay = new Date(2026, 10, 2, 12, 0, 0); // 2.11.2026

  it('retitles an automatic date title to the new day', () => {
    expect(retitledEntryTitle('27.10.2026', originalDay, newDay, 'fi')).toBe('2.11.2026');
    expect(retitledEntryTitle(' 27.10.2026 ', originalDay, newDay, 'fi')).toBe('2.11.2026');
    expect(retitledEntryTitle('Oct 27, 2026', originalDay, newDay, 'en')).toBe('Nov 2, 2026');
  });

  it('keeps a title the user typed', () => {
    expect(retitledEntryTitle('Kiitos päivstä', originalDay, newDay, 'fi')).toBe('Kiitos päivstä');
    expect(retitledEntryTitle('27.10.2026 Kötöä', originalDay, newDay, 'fi')).toBe(
      '27.10.2026 Kötöä'
    );
  });

  it('leaves an empty title empty so the new automatic title is applied', () => {
    expect(retitledEntryTitle('', originalDay, newDay, 'fi')).toBe('');
    expect(retitledEntryTitle('   ', originalDay, newDay, 'fi')).toBe('');
    expect(resolveEntryTitle(retitledEntryTitle('', originalDay, newDay, 'fi'), newDay, 'fi')).toBe(
      '2.11.2026'
    );
  });

  it('is a no-op when the day did not change', () => {
    expect(retitledEntryTitle('27.10.2026', originalDay, originalDay, 'fi')).toBe('27.10.2026');
  });

  it('recognises an automatic title written in the other language', () => {
    // The entry was created while the UI was English; the UI is now Finnish.
    expect(retitledEntryTitle('Oct 27, 2026', originalDay, newDay, 'fi')).toBe('2.11.2026');
    expect(retitledEntryTitle('27.10.2026', originalDay, newDay, 'en')).toBe('Nov 2, 2026');
  });

  it('matches case-insensitively', () => {
    expect(retitledEntryTitle('oct 27, 2026', originalDay, newDay, 'en')).toBe('Nov 2, 2026');
  });
});
