import { describe, expect, it, vi } from 'vitest';

import JournalStore from './JournalStore';

vi.mock('@/lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
vi.mock('@/lib/toast', () => ({ showError: vi.fn(), showSuccess: vi.fn() }));
vi.mock('./UserStore', () => ({ default: { currentUser: null } }));
vi.mock('./ErrorStore', () => ({ default: { addError: vi.fn() } }));
vi.mock('@/i18n/config', () => ({ default: { t: (k: string) => k, language: 'fi' } }));

const entry = (id: string, iso: string) => ({
  id,
  title: id,
  content: id,
  createdAt: new Date(iso),
  updatedAt: new Date(iso),
});

describe('JournalStore.getFilteredEntries sort order', () => {
  const entries = [
    entry('oct27-late', '2026-10-27T18:00:00'),
    entry('oct27-early', '2026-10-27T08:00:00'),
    entry('oct25', '2026-10-25T12:00:00'),
    entry('mar2025', '2025-03-27T12:00:00'),
  ];

  it('returns newest first by default', () => {
    JournalStore.setEntries(entries as never);
    JournalStore.setSortOrder('desc');
    expect(JournalStore.getFilteredEntries().map(e => e.id)).toEqual([
      'oct27-late',
      'oct27-early',
      'oct25',
      'mar2025',
    ]);
  });

  it('orders days and entries within a day oldest first', () => {
    JournalStore.setEntries(entries as never);
    JournalStore.setSortOrder('asc');
    expect(JournalStore.getFilteredEntries().map(e => e.id)).toEqual([
      'mar2025',
      'oct25',
      'oct27-early',
      'oct27-late',
    ]);
  });

  it('does not mutate the stored entries', () => {
    JournalStore.setEntries(entries as never);
    JournalStore.setSortOrder('asc');
    JournalStore.getFilteredEntries();
    expect(JournalStore.entries[0].id).toBe('oct27-late');
  });
});
