'use client';

import { observer } from 'mobx-react-lite';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useTranslation } from '@/hooks/useTranslation';
import { showError, showSuccess } from '@/lib/toast';
import { JournalStore, TagStore, TasksStore } from '@/stores';
import {
  type JournalExportPayload,
  downloadBlob,
  journalToJson,
  journalToMarkdown,
  journalToPdf,
} from '@/utils/exportJournal';
import { createZip } from '@/utils/zip';

type ExportKind = 'markdown' | 'json' | 'pdf' | 'all';

async function buildPayload(): Promise<JournalExportPayload> {
  await Promise.all([
    JournalStore.fetchEntries(),
    TasksStore.fetchTasks(),
    TasksStore.fetchHistoryTasks(),
    TagStore.fetchTags(),
  ]);

  const historyById = new Map(TasksStore.historyTasks.map(task => [task.id, task]));
  const tasks = [
    ...TasksStore.tasks,
    ...TasksStore.historyTasks.filter(
      task => !TasksStore.tasks.some(active => active.id === task.id)
    ),
  ];

  return {
    exportedAt: new Date().toISOString(),
    journal: JournalStore.entries,
    tasks: tasks.map(task => ({
      ...task,
      completedAt: historyById.get(task.id)?.completedAt ?? task.completedAt,
    })),
    tags: TagStore.tags.map(tag => ({
      name: tag.name,
      color: tag.color,
      count: tag.count,
    })),
  };
}

export const ExportDataCard = observer(function ExportDataCard() {
  const { t } = useTranslation();
  const [exporting, setExporting] = useState<ExportKind | null>(null);

  const handleExport = async (kind: ExportKind) => {
    try {
      setExporting(kind);
      const payload = await buildPayload();
      if (payload.journal.length === 0 && payload.tasks.length === 0) {
        showError(t('auth.profile.export.empty'));
        return;
      }

      const encoder = new TextEncoder();
      const markdown = journalToMarkdown(payload);
      const json = journalToJson(payload);
      const pdf = journalToPdf(payload);

      if (kind === 'markdown') {
        downloadBlob('journario-journal.md', new Blob([markdown], { type: 'text/markdown' }));
      } else if (kind === 'json') {
        downloadBlob('journario-export.json', new Blob([json], { type: 'application/json' }));
      } else if (kind === 'pdf') {
        downloadBlob(
          'journario-journal.pdf',
          new Blob([Uint8Array.from(pdf)], { type: 'application/pdf' })
        );
      } else {
        const zip = createZip([
          { name: 'journario-journal.md', data: encoder.encode(markdown) },
          { name: 'journario-export.json', data: encoder.encode(json) },
          { name: 'journario-journal.pdf', data: pdf },
        ]);
        downloadBlob(
          'journario-export.zip',
          new Blob([Uint8Array.from(zip)], { type: 'application/zip' })
        );
      }

      showSuccess(t('auth.profile.export.success'));
    } catch (error) {
      console.error('Export failed:', error);
      showError(t('auth.profile.export.error'));
    } finally {
      setExporting(null);
    }
  };

  return (
    <Card className="border-gray-200 dark:border-gray-800">
      <CardHeader>
        <CardTitle>{t('auth.profile.export.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('auth.profile.export.description')}
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            variant="outline"
            onClick={() => handleExport('markdown')}
            disabled={exporting !== null}
          >
            {t('auth.profile.export.markdown')}
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport('json')}
            disabled={exporting !== null}
          >
            {t('auth.profile.export.json')}
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport('pdf')}
            disabled={exporting !== null}
          >
            {t('auth.profile.export.pdf')}
          </Button>
          <Button onClick={() => handleExport('all')} disabled={exporting !== null}>
            {exporting ? t('auth.profile.export.exporting') : t('auth.profile.export.all')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});
