const MOOD_VALUES = {
  excited: 8,
  happy: 7,
  grateful: 6,
  calm: 5,
  neutral: 4,
  tired: 3,
  anxious: 2,
  sad: 1,
  angry: 0,
} as const;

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

  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
}
