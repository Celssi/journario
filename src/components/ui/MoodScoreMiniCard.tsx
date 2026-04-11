import { collection, getDocs } from 'firebase/firestore';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';

import { MiniCard } from './MiniCard';

interface MoodScoreMiniCardProps {
  title?: string;
}

function getMoodEmoji(score: number): string {
  if (score >= 7) return '🤩';
  if (score >= 6) return '😊';
  if (score >= 5) return '😌';
  if (score >= 4) return '😐';
  if (score >= 3) return '😴';
  if (score >= 2) return '😰';
  if (score >= 1) return '😢';
  return '😠';
}

export function MoodScoreMiniCard({ title }: MoodScoreMiniCardProps) {
  const [user] = useAuthState(auth);
  const [score, setScore] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  const resolvedTitle = title ?? t('app.analytics.cards.moodScore30d');

  const getMoodLabel = (value: number): string => {
    if (value >= 7) return t('app.analytics.moodScore.labels.veryPositive');
    if (value >= 6) return t('app.analytics.moodScore.labels.positive');
    if (value >= 5) return t('app.analytics.moodScore.labels.calm');
    if (value >= 4) return t('app.analytics.moodScore.labels.neutral');
    if (value >= 3) return t('app.analytics.moodScore.labels.tired');
    if (value >= 2) return t('app.analytics.moodScore.labels.anxious');
    if (value >= 1) return t('app.analytics.moodScore.labels.sad');
    return t('app.analytics.moodScore.labels.veryLow');
  };

  useEffect(() => {
    async function calculateMoodScore() {
      if (!user) return;

      try {
        const journalRef = collection(db, 'users', user.uid, 'journal');
        const journalSnapshot = await getDocs(journalRef);

        const moodValues = {
          excited: 8,
          happy: 7,
          grateful: 6,
          calm: 5,
          neutral: 4,
          tired: 3,
          anxious: 2,
          sad: 1,
          angry: 0,
        };

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const moods = journalSnapshot.docs
          .map(doc => {
            const data = doc.data();
            return {
              mood: data.mood,
              createdAt: data.createdAt?.toDate(),
            };
          })
          .filter(entry => entry.mood && entry.createdAt >= thirtyDaysAgo)
          .map(entry => moodValues[entry.mood?.toLowerCase() as keyof typeof moodValues] ?? 4);

        const calculatedScore =
          moods.length > 0
            ? Math.round((moods.reduce((a, b) => a + b, 0) / moods.length) * 10) / 10
            : 0;

        setScore(calculatedScore);
      } catch (error) {
        console.error('Error calculating mood score:', error);
      } finally {
        setLoading(false);
      }
    }

    calculateMoodScore();
  }, [user]);

  if (loading) {
    return (
      <MiniCard
        title={resolvedTitle}
        value="..."
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
      />
    );
  }

  return (
    <div className="group relative">
      <MiniCard
        title={resolvedTitle}
        value={score}
        valueExtra={
          <span title={getMoodLabel(score)} className="inline-block">
            {getMoodEmoji(score)}
          </span>
        }
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
      />
      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute z-50 left-1/2 -translate-x-1/2 top-full mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="relative">
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-white dark:bg-gray-800 border-l border-t border-gray-200 dark:border-gray-700"></div>
          <div className="px-4 py-3">
            <p className="text-base font-semibold mb-1 flex items-center gap-2">
              {getMoodEmoji(score)}
              <span className="text-gray-900 dark:text-gray-100">{getMoodLabel(score)}</span>
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {t('app.analytics.moodScore.description')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
