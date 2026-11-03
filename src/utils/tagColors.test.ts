import { describe, expect, it } from 'vitest';

import { isTagColorId, replaceTagNames, resolveTagColorId } from './tagColors';

describe('tagColors', () => {
  it('accepts known colour ids only', () => {
    expect(isTagColorId('rose')).toBe(true);
    expect(isTagColorId('magenta')).toBe(false);
    expect(isTagColorId(undefined)).toBe(false);
  });

  it('falls back to a cycling palette when no colour is stored', () => {
    expect(resolveTagColorId(undefined, 0)).toBe('blue');
    expect(resolveTagColorId('not-a-color', 1)).toBe('violet');
    expect(resolveTagColorId('emerald')).toBe('emerald');
    expect(resolveTagColorId(undefined, 'Työ')).toBe(resolveTagColorId(null, 'työ'));
  });

  it('replaces and deduplicates tag names when merging', () => {
    expect(replaceTagNames(['work', 'testi', 'work'], 'testi', 'work')).toEqual(['work']);
    expect(replaceTagNames(['home', 'errands'], 'home', 'life')).toEqual(['life', 'errands']);
  });
});
