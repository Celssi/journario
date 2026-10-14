import { describe, expect, it } from 'vitest';

import { moodEmojis, moodOptions } from './moods';

describe('moodEmojis', () => {
  it('uses the same emojis as the New Entry mood options', () => {
    expect(moodEmojis.calm).toBe('😌');
    expect(moodEmojis.grateful).toBe('🙏');
    expect(moodEmojis.neutral).toBe('😐');
    expect(moodEmojis.excited).toBe('🤩');
  });

  it('keeps New Entry options aligned with the shared map', () => {
    for (const option of moodOptions) {
      expect(moodEmojis[option.value]).toBe(option.emoji);
    }
  });
});
