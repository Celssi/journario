export const MOOD_VALUES = {
  excited: 8,
  happy: 7,
  grateful: 6,
  calm: 5,
  peaceful: 5,
  neutral: 4,
  tired: 3,
  anxious: 2,
  sad: 1,
  angry: 0,
} as const;

export type MoodScoreRange = 7 | 30 | 90 | 'all';

export const MOOD_SCORE_RANGES: MoodScoreRange[] = [7, 30, 90, 'all'];

export type MoodScoredEntry = {
  mood?: string | null;
  createdAt?: Date | string | null;
};

export function moodValueFor(mood?: string | null): number | null {
  if (!mood) return null;
  const key = mood.toLowerCase() as keyof typeof MOOD_VALUES;
  return key in MOOD_VALUES ? MOOD_VALUES[key] : 4;
}

export function rangeStartDate(range: MoodScoreRange, now = new Date()): Date | null {
  if (range === 'all') return null;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - range);
  return start;
}

export function collectRecentMoodScores(
  docs: { data: () => { mood?: string; createdAt?: { toDate: () => Date } } }[],
  since: Date
): number[] {
  const scores: number[] = [];

  for (const doc of docs) {
    const data = doc.data();
    const mood = data.mood;
    const createdAt = data.createdAt?.toDate();

    if (!mood || !createdAt || createdAt < since) {
      continue;
    }

    scores.push(MOOD_VALUES[mood.toLowerCase() as keyof typeof MOOD_VALUES] ?? 4);
  }

  return scores;
}

export function averageMoodScore(scores: number[]): number | null {
  if (scores.length === 0) {
    return null;
  }

  return Math.round((scores.reduce((sum, value) => sum + value, 0) / scores.length) * 10) / 10;
}

export function collectMoodScores(
  entries: MoodScoredEntry[],
  range: MoodScoreRange,
  now = new Date()
): number[] {
  const since = rangeStartDate(range, now);

  return entries.flatMap(entry => {
    if (!entry.mood || !entry.createdAt) return [];
    const createdAt = entry.createdAt instanceof Date ? entry.createdAt : new Date(entry.createdAt);
    if (Number.isNaN(createdAt.getTime())) return [];
    if (since && createdAt < since) return [];
    const value = moodValueFor(entry.mood);
    return value == null ? [] : [value];
  });
}

export function calculateMoodScore(
  entries: MoodScoredEntry[],
  range: MoodScoreRange,
  now = new Date()
): number | null {
  return averageMoodScore(collectMoodScores(entries, range, now));
}

export function moodEmojiForScore(score: number | null): string {
  if (score == null) return '';
  if (score >= 7) return '🤩';
  if (score >= 6) return '😊';
  if (score >= 5) return '😌';
  if (score >= 4) return '😐';
  if (score >= 3) return '😴';
  if (score >= 2) return '😰';
  if (score >= 1) return '😢';
  return '😠';
}

export function moodLabelKeyForScore(score: number | null): string {
  if (score == null) return 'app.analytics.moodScore.labels.none';
  if (score >= 7) return 'app.analytics.moodScore.labels.veryPositive';
  if (score >= 6) return 'app.analytics.moodScore.labels.positive';
  if (score >= 5) return 'app.analytics.moodScore.labels.calm';
  if (score >= 4) return 'app.analytics.moodScore.labels.neutral';
  if (score >= 3) return 'app.analytics.moodScore.labels.tired';
  if (score >= 2) return 'app.analytics.moodScore.labels.anxious';
  if (score >= 1) return 'app.analytics.moodScore.labels.sad';
  return 'app.analytics.moodScore.labels.veryLow';
}
