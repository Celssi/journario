import { describe, expect, it } from 'vitest';

import { journalToJson, journalToMarkdown, journalToPdf } from './exportJournal';
import { createZip } from './zip';

const payload = {
  exportedAt: '2026-10-14T12:00:00.000Z',
  journal: [
    {
      id: '1',
      title: 'Morning walk',
      content: '<p>A calm day with <strong>sunshine</strong>.</p>',
      mood: 'calm',
      tags: ['nature'],
      createdAt: new Date('2026-10-13T08:00:00Z'),
    },
  ],
  tasks: [
    {
      id: 't1',
      title: 'Water plants',
      completed: true,
      skipped: false,
      createdAt: new Date('2026-10-12T08:00:00Z'),
    },
  ],
  tags: [{ name: 'nature', color: 'emerald', count: 1 }],
};

describe('journal export', () => {
  it('renders markdown with stripped html and metadata', () => {
    const markdown = journalToMarkdown(payload);
    expect(markdown).toContain('# Journario export');
    expect(markdown).toContain('## Morning walk');
    expect(markdown).toContain('Mood: calm');
    expect(markdown).toContain('A calm day with sunshine.');
    expect(markdown).not.toContain('<p>');
  });

  it('includes journal, tasks and tags in JSON', () => {
    const parsed = JSON.parse(journalToJson(payload));
    expect(parsed.journal).toHaveLength(1);
    expect(parsed.tasks[0].title).toBe('Water plants');
    expect(parsed.tags[0].name).toBe('nature');
  });

  it('builds a PDF that includes the entry title', () => {
    const pdf = journalToPdf(payload);
    const text = new TextDecoder().decode(pdf);
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('Morning walk');
    expect(text).toContain('%%EOF');
  });

  it('packs files into a zip archive', () => {
    const zip = createZip([
      { name: 'journal.md', data: new TextEncoder().encode('hello') },
      { name: 'journal.json', data: new TextEncoder().encode('{}') },
    ]);
    const text = new TextDecoder().decode(zip);
    expect(text).toContain('journal.md');
    expect(text).toContain('journal.json');
  });
});
