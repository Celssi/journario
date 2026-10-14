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
