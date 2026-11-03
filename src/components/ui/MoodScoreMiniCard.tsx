import { observer } from 'mobx-react-lite';

import { useMemo } from 'react';

import { useTranslation } from '@/hooks/useTranslation';
import { JournalStore } from '@/stores';
import {
  type MoodScoredEntry,
  calculateMoodScore,
  moodEmojiForScore,
  moodLabelKeyForScore,
} from '@/utils/moodScore';

import { MiniCard } from './MiniCard';

interface MoodScoreMiniCardProps {
  title?: string;
  onWriteEntry?: () => void;
  /** Entries to score; defaults to the journal store so every card uses the same data. */
  entries?: MoodScoredEntry[];
  loading?: boolean;
}

function MoodScoreIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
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
  );
}

/** 30-day mood score tile (fixed window; the trend chart has its own period switch). */
export const MoodScoreMiniCard = observer(function MoodScoreMiniCard({
  title,
  onWriteEntry,
  entries: entriesProp,
  loading: loadingProp,
}: MoodScoreMiniCardProps) {
  const { t } = useTranslation();
  const entries = entriesProp ?? JournalStore.entries;
  const score = useMemo(() => calculateMoodScore(entries, 30), [entries]);
  const resolvedTitle = title ?? t('app.analytics.cards.moodScore30d');
  const isEmpty = score == null;
  const moodLabel = isEmpty ? t('app.analytics.moodScore.empty') : t(moodLabelKeyForScore(score));

  const loading = loadingProp ?? JournalStore.loading;
  if (loading && entries.length === 0) {
    return <MiniCard title={resolvedTitle} value="..." icon={<MoodScoreIcon />} />;
  }

  return (
    <MiniCard
      title={resolvedTitle}
      value={isEmpty ? '–' : score}
      valueExtra={
        isEmpty ? undefined : (
          <span title={moodLabel} className="inline-block">
            {moodEmojiForScore(score)}
          </span>
        )
      }
      hint={
        isEmpty && onWriteEntry ? (
          <button
            type="button"
            onClick={onWriteEntry}
            className="font-semibold text-blue-700 hover:underline dark:text-blue-300"
          >
            {t('app.analytics.moodScore.writeEntry')}
          </button>
        ) : (
          moodLabel
        )
      }
      icon={<MoodScoreIcon />}
    />
  );
});
