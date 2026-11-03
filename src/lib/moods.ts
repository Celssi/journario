export const moodEmojis: Record<string, string> = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  neutral: '😐',
  excited: '🤩',
  tired: '😴',
  anxious: '😰',
  grateful: '🙏',
  calm: '😌',
  peaceful: '😌',
};

export const moodOptions = [
  { value: 'happy', emoji: moodEmojis.happy },
  { value: 'excited', emoji: moodEmojis.excited },
  { value: 'grateful', emoji: moodEmojis.grateful },
  { value: 'calm', emoji: moodEmojis.calm },
  { value: 'neutral', emoji: moodEmojis.neutral },
  { value: 'tired', emoji: moodEmojis.tired },
  { value: 'anxious', emoji: moodEmojis.anxious },
  { value: 'sad', emoji: moodEmojis.sad },
  { value: 'angry', emoji: moodEmojis.angry },
] as const;

/** Emoji for a stored mood key (case-insensitive); neutral face for unknown values. */
export function moodEmoji(mood?: string | null): string {
  if (!mood) return '';
  return moodEmojis[mood.toLowerCase()] ?? '😐';
}

/** Localized label for a stored mood key; falls back to the raw value for unknown moods. */
export function moodLabel(mood: string | null | undefined, t: (key: string) => string): string {
  if (!mood) return '';
  const key = mood.toLowerCase();
  return key in moodEmojis ? t(`app.journal.moods.${key}`) : mood;
}
