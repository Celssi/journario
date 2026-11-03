import { observer } from 'mobx-react-lite';

import { useMemo, useState } from 'react';

import { useTranslation } from '@/hooks/useTranslation';
import { JournalStore } from '@/stores';
import {
  MOOD_SCORE_RANGES,
  type MoodScoreRange,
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
  );
}

function rangeTitleKey(range: MoodScoreRange): string {
  if (range === 7) return 'app.analytics.cards.moodScore7d';
  if (range === 90) return 'app.analytics.cards.moodScore90d';
  if (range === 'all') return 'app.analytics.cards.moodScoreAll';
  return 'app.analytics.cards.moodScore30d';
}

export const MoodScoreMiniCard = observer(function MoodScoreMiniCard({
  title,
  onWriteEntry,
  entries: entriesProp,
  loading: loadingProp,
}: MoodScoreMiniCardProps) {
  const { t } = useTranslation();
  const [range, setRange] = useState<MoodScoreRange>(30);
  const entries = entriesProp ?? JournalStore.entries;
  const score = useMemo(() => calculateMoodScore(entries, range), [entries, range]);
  const resolvedTitle = title ?? t(rangeTitleKey(range));
  const isEmpty = score == null;
  const moodLabel = isEmpty ? t('app.analytics.moodScore.empty') : t(moodLabelKeyForScore(score));
  const emoji = moodEmojiForScore(score);

  const loading = loadingProp ?? JournalStore.loading;
  if (loading && entries.length === 0) {
    return <MiniCard title={resolvedTitle} value="..." icon={<MoodScoreIcon />} />;
  }

  return (
    <div className="group relative">
      <MiniCard
        title={resolvedTitle}
        value={isEmpty ? '–' : score}
        valueExtra={
          isEmpty ? undefined : (
            <span title={moodLabel} className="inline-block">
              {emoji}
            </span>
          )
        }
        icon={<MoodScoreIcon />}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {MOOD_SCORE_RANGES.map(option => (
          <button
            key={String(option)}
            type="button"
            onClick={() => setRange(option)}
            aria-pressed={range === option}
            className={`relative rounded-full px-2.5 py-1 text-xs font-medium after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] ${
              range === option
                ? 'bg-blue-600 text-white dark:bg-blue-500'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {t(`app.analytics.moodScore.range.${option}`)}
          </button>
        ))}
        {isEmpty && onWriteEntry ? (
          <button
            type="button"
            onClick={onWriteEntry}
            className="ml-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            {t('app.analytics.moodScore.writeEntry')}
          </button>
        ) : null}
      </div>
      <div className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl border border-gray-200 bg-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 dark:border-gray-700 dark:bg-gray-800">
        <div className="relative">
          <div className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"></div>
          <div className="px-4 py-3">
            <p className="mb-1 flex items-center gap-2 text-base font-semibold">
              {isEmpty ? null : emoji}
              <span className="text-gray-900 dark:text-gray-100">{moodLabel}</span>
            </p>
            <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              {isEmpty
                ? t('app.analytics.moodScore.empty')
                : t('app.analytics.moodScore.descriptionRange')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});
