'use client';

import { Lock, Sparkles } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { useEffect } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useTranslation } from '@/hooks/useTranslation';
import { JournalStore } from '@/stores';
import {
  type InsightId,
  type InsightProgress,
  bestWeekday,
  insightProgress,
  tagMoods,
} from '@/utils/journalGame';

function ProgressRow({ item }: { item: InsightProgress }) {
  const { t } = useTranslation();
  const percent = Math.round((item.have / item.need) * 100);
  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
        <Lock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
        <span className="font-medium">{t(`app.analytics.insights.${item.id}.title`)}</span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={item.need}
        aria-valuenow={item.have}
      >
        <div
          className="h-full rounded-full bg-blue-600 transition-[width] dark:bg-blue-400"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
        {t(`app.analytics.insights.${item.id}.locked`, { count: item.need - item.have })}
      </p>
    </div>
  );
}

function OpenInsight({ id, text }: { id: InsightId; text: string }) {
  const { t } = useTranslation();
  return (
    <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-950/40">
      <div className="flex items-center gap-2 text-sm font-medium text-blue-800 dark:text-blue-300">
        <Sparkles className="h-4 w-4 shrink-0" aria-hidden />
        {t(`app.analytics.insights.${id}.title`)}
      </div>
      <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{text}</p>
    </div>
  );
}

/**
 * Insights that open as the journal grows. The reward for writing is
 * learning something about yourself, not points.
 */
export const InsightsCard = observer(function InsightsCard() {
  const { t } = useTranslation();

  useEffect(() => {
    if (!JournalStore.hasLoaded && !JournalStore.loading) {
      void JournalStore.fetchEntries();
    }
  }, []);

  const entries = JournalStore.entries;
  const progress = insightProgress(entries);
  const weekday = bestWeekday(entries);
  const tags = tagMoods(entries);

  const textFor = (id: InsightId): string => {
    if (id === 'weekday') {
      return weekday === null
        ? t('app.analytics.insights.weekday.none')
        : t('app.analytics.insights.weekday.result', {
            day: t(`app.analytics.insights.weekdays.${weekday}`),
          });
    }
    if (id === 'tags') {
      return tags.length === 0
        ? t('app.analytics.insights.tags.none')
        : t('app.analytics.insights.tags.result', {
            tags: tags.map(item => `#${item.tag}`).join(', '),
          });
    }
    return t('app.analytics.insights.moodTrend.result');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{t('app.analytics.insights.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {progress.map(item =>
          item.open ? (
            <OpenInsight key={item.id} id={item.id} text={textFor(item.id)} />
          ) : (
            <ProgressRow key={item.id} item={item} />
          )
        )}
      </CardContent>
    </Card>
  );
});
