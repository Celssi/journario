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

  const periodSwitch = (
    <div
      role="group"
      aria-label={t('app.analytics.moodScore.rangeLabel')}
      className="relative z-10 inline-flex shrink-0 rounded-full bg-slate-100 p-0.5 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-white/10"
    >
      {MOOD_SCORE_RANGES.map(option => (
        <button
          key={String(option)}
          type="button"
          onClick={() => setRange(option)}
          aria-pressed={range === option}
          className={`min-h-7 min-w-7 rounded-full px-2 text-[11px] font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            range === option
              ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          {t(`app.analytics.moodScore.range.${option}`)}
        </button>
      ))}
    </div>
  );

  return (
    <div className="group relative h-full">
      <MiniCard
        title={resolvedTitle}
        value={isEmpty ? '–' : score}
        action={periodSwitch}
        valueExtra={
          isEmpty ? (
            onWriteEntry ? (
              <button
                type="button"
                onClick={onWriteEntry}
                className="relative z-10 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-300"
              >
                {t('app.analytics.moodScore.writeEntry')}
              </button>
            ) : undefined
          ) : (
            <span title={moodLabel} className="inline-block">
              {emoji}
            </span>
          )
        }
        icon={<MoodScoreIcon />}
      />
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
