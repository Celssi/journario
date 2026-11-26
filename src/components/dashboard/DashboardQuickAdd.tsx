'use client';

import { CheckSquare, NotebookPen } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { FormEvent, useState } from 'react';

import Link from 'next/link';

import { QuickDuePicker } from '@/components/dashboard/QuickDuePicker';
import { Card, CardContent } from '@/components/ui/Card';
import { Composer } from '@/components/ui/Composer';
import { useTodayDateString } from '@/hooks/useTodayDateString';
import { useTranslation } from '@/hooks/useTranslation';
import { JournalStore, TasksStore } from '@/stores';

type Mode = 'entry' | 'task';

export const DashboardQuickAdd = observer(function DashboardQuickAdd({
  onCreated,
}: {
  onCreated?: () => void;
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>('task');
  const [value, setValue] = useState('');
  const [adding, setAdding] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const today = useTodayDateString();

  const placeholder =
    mode === 'entry'
      ? t('app.dashboard.quickAdd.entryPlaceholder')
      : t('app.dashboard.quickAdd.taskPlaceholder');
  const submitLabel =
    mode === 'entry' ? t('app.dashboard.quickAdd.addEntry') : t('app.dashboard.quickAdd.addTask');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (!text) return;
    try {
      setAdding(true);
      if (mode === 'entry') {
        const result = await JournalStore.addEntry('', text, '', '');
        if (result) {
          setValue('');
          onCreated?.();
        }
      } else {
        await TasksStore.addTask({
          title: text,
          priority: 'medium',
          dueDate: dueDate ? new Date(dueDate) : null,
          dueTime: dueDate && dueTime ? dueTime : null,
        });
        setValue('');
        setDueDate('');
        setDueTime('');
        onCreated?.();
      }
    } catch (error) {
      console.error('Quick add failed:', error);
    } finally {
      setAdding(false);
    }
  };

  const tabs: { id: Mode; label: string; Icon: typeof NotebookPen }[] = [
    { id: 'task', label: t('app.dashboard.quickAdd.modeTask'), Icon: CheckSquare },
    { id: 'entry', label: t('app.dashboard.quickAdd.modeEntry'), Icon: NotebookPen },
  ];

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={t('app.dashboard.quickAdd.title')}
            className="flex w-full rounded-xl bg-slate-100 p-1 sm:inline-flex sm:w-auto dark:bg-slate-800"
          >
            {tabs.map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(id)}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-sm sm:min-h-[36px] sm:flex-none sm:justify-start font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? 'bg-white text-blue-800 shadow-sm dark:bg-slate-700 dark:text-blue-200'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </div>
          <span className="hidden text-xs font-medium text-slate-600 sm:inline dark:text-slate-300">
            {t('app.dashboard.quickAdd.enterHint')}
          </span>
        </div>

        <Composer
          value={value}
          onChange={setValue}
          onSubmit={handleSubmit}
          placeholder={placeholder}
          submitLabel={submitLabel}
          busy={adding}
        />

        {mode === 'task' && (
          <QuickDuePicker
            today={today}
            dueDate={dueDate}
            dueTime={dueTime}
            onDueDateChange={setDueDate}
            onDueTimeChange={setDueTime}
          />
        )}

        {mode === 'entry' && (
          <div className="flex justify-end">
            <Link
              href="/app/journal?new=1"
              className="text-xs font-medium text-blue-700 hover:underline dark:text-blue-300"
            >
              {t('app.dashboard.quickAdd.openEditor')}
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
});
