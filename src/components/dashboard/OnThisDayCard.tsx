'use client';

import { observer } from 'mobx-react-lite';

import Link from 'next/link';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ClientDateText } from '@/components/ui/ClientDateText';
import { useTranslation } from '@/hooks/useTranslation';
import { moodEmojis } from '@/lib/moods';
import { stripHtml } from '@/lib/utils';
import { JournalStore } from '@/stores';
import { findOnThisDayMemories } from '@/utils/onThisDay';

export const OnThisDayCard = observer(function OnThisDayCard() {
  const { t } = useTranslation();
  const memories = findOnThisDayMemories(JournalStore.entries).slice(0, 3);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{t('app.dashboard.onThisDay.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        {memories.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('app.dashboard.onThisDay.empty')}
          </p>
        ) : (
          <ul className="space-y-3">
            {memories.map(memory => {
              const excerpt = stripHtml(memory.content || '').slice(0, 140);
              return (
                <li key={memory.id}>
                  <Link
                    href={`/app/journal/${memory.id}`}
                    className="block rounded-lg border border-slate-200 p-3 transition-colors hover:border-blue-300 dark:border-slate-700 dark:hover:border-blue-500/40"
                  >
                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      {t('app.dashboard.onThisDay.yearsAgo', { count: memory.yearsAgo })}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      {memory.mood ? (
                        <span aria-hidden>{moodEmojis[memory.mood.toLowerCase()] || ''}</span>
                      ) : null}
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {memory.title || t('app.dashboard.onThisDay.untitled')}
                      </p>
                    </div>
                    {excerpt ? (
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                        {excerpt}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <ClientDateText date={memory.createdAt} />
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
});
