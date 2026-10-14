'use client';

import { ReactNode } from 'react';

import { useTranslation } from '@/hooks/useTranslation';

function BrowserFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700/60 dark:bg-slate-900">
      <div className="flex items-center gap-2 border-b border-gray-200 bg-slate-50 px-4 py-2.5 dark:border-gray-800 dark:bg-slate-800/80">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden />
        <figcaption className="ml-2 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
          {title}
        </figcaption>
      </div>
      <div className="p-4">{children}</div>
    </figure>
  );
}

function JournalScreenshot() {
  const { t } = useTranslation();

  return (
    <div className="space-y-3" aria-hidden>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {t('landing.screenshots.journal.title')}
        </p>
        <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-xs text-blue-600 dark:text-blue-300">
          {t('common.date.today')}
        </span>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/70">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-lg">😌</span>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {t('landing.journalPreview.title')}
          </p>
        </div>
        <p className="line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {t('landing.journalPreview.content')}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">
            {t('landing.journalPreview.tags.gratitude')}
          </span>
          <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] text-sky-700 dark:text-sky-300">
            {t('landing.journalPreview.tags.nature')}
          </span>
        </div>
      </div>
    </div>
  );
}

function MoodScreenshot() {
  const { t } = useTranslation();

  return (
    <div className="space-y-3" aria-hidden>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {t('landing.screenshots.mood.title')}
        </p>
        <span className="text-xs text-slate-500 dark:text-slate-400">30d</span>
      </div>
      <div className="flex items-end gap-3">
        <p className="text-3xl font-bold text-slate-900 dark:text-white">6.4</p>
        <span className="text-2xl">😊</span>
      </div>
      <svg viewBox="0 0 220 72" className="h-16 w-full" role="img">
        <title>{t('landing.screenshots.mood.title')}</title>
        <path
          d="M4 52 C 28 48, 40 28, 64 32 C 88 36, 100 18, 124 22 C 148 26, 160 40, 184 24 C 200 14, 210 20, 216 16"
          fill="none"
          stroke="currentColor"
          className="text-blue-500"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function TasksScreenshot() {
  const { t } = useTranslation();

  return (
    <div className="space-y-3" aria-hidden>
      <p className="text-sm font-semibold text-slate-900 dark:text-white">
        {t('landing.screenshots.tasks.title')}
      </p>
      <ul className="space-y-2">
        <li className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/70">
          <span className="h-4 w-4 rounded-full border-2 border-blue-500" />
          <span className="flex-1 text-sm text-slate-800 dark:text-slate-100">
            {t('landing.journalPreview.tags.selfCare')}
          </span>
          <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] text-amber-700 dark:text-amber-300">
            {t('app.tasks.form.priority.medium')}
          </span>
        </li>
        <li className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/70">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
            ✓
          </span>
          <span className="flex-1 text-sm text-slate-400 line-through">
            {t('landing.journalPreview.tags.nature')}
          </span>
        </li>
      </ul>
    </div>
  );
}

export function ProductScreenshots() {
  const { t } = useTranslation();

  return (
    <section className="bg-slate-50/50 py-20 md:py-28 dark:bg-slate-800/50">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl dark:text-white">
            {t('landing.screenshots.title')}
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-300">
            {t('landing.screenshots.subtitle')}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <BrowserFrame title={t('landing.screenshots.journal.title')}>
              <JournalScreenshot />
            </BrowserFrame>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              {t('landing.screenshots.journal.caption')}
            </p>
          </div>
          <div>
            <BrowserFrame title={t('landing.screenshots.mood.title')}>
              <MoodScreenshot />
            </BrowserFrame>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              {t('landing.screenshots.mood.caption')}
            </p>
          </div>
          <div>
            <BrowserFrame title={t('landing.screenshots.tasks.title')}>
              <TasksScreenshot />
            </BrowserFrame>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              {t('landing.screenshots.tasks.caption')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
