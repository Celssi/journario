import { stripHtml } from '@/lib/utils';

export type ExportJournalEntry = {
  id: string;
  title?: string;
  content?: string;
  mood?: string | null;
  tags?: string[];
  createdAt: Date | string;
  updatedAt?: Date | string;
};

export type ExportTask = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  skipped: boolean;
  priority?: string;
  tags?: string[];
  dueDate?: Date | string | null;
  createdAt?: Date | string;
  completedAt?: Date | string | null;
};

export type ExportTag = {
  name: string;
  color?: string | null;
  count?: number;
};

export type JournalExportPayload = {
  exportedAt: string;
  journal: ExportJournalEntry[];
  tasks: ExportTask[];
  tags: ExportTag[];
};

function toIso(value?: Date | string | null): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function formatDisplayDate(value?: Date | string | null): string {
  const iso = toIso(value);
  if (!iso) return '';
  return iso.slice(0, 10);
}

export function serializeExportPayload(payload: JournalExportPayload): JournalExportPayload {
  return {
    exportedAt: payload.exportedAt,
    journal: payload.journal.map(entry => ({
      id: entry.id,
      title: entry.title || '',
      content: stripHtml(entry.content || ''),
      mood: entry.mood || null,
      tags: entry.tags || [],
      createdAt: toIso(entry.createdAt) || '',
      updatedAt: toIso(entry.updatedAt) || undefined,
    })),
    tasks: payload.tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: stripHtml(task.description || ''),
      completed: task.completed,
      skipped: task.skipped,
      priority: task.priority,
      tags: task.tags || [],
      dueDate: toIso(task.dueDate),
      createdAt: toIso(task.createdAt) || undefined,
      completedAt: toIso(task.completedAt),
    })),
    tags: payload.tags.map(tag => ({
      name: tag.name,
      color: tag.color || null,
      count: tag.count,
    })),
  };
}

export function journalToMarkdown(payload: JournalExportPayload): string {
  const data = serializeExportPayload(payload);
  const sections = ['# Journario export', '', `Exported: ${data.exportedAt}`, ''];

  if (data.journal.length === 0) {
    sections.push('_No journal entries._', '');
  }

  for (const entry of data.journal) {
    sections.push(`## ${entry.title || 'Untitled'}`);
    sections.push('');
    sections.push(`- Date: ${formatDisplayDate(entry.createdAt)}`);
    if (entry.mood) sections.push(`- Mood: ${entry.mood}`);
    if (entry.tags && entry.tags.length > 0) sections.push(`- Tags: ${entry.tags.join(', ')}`);
    sections.push('');
    sections.push(entry.content || '');
    sections.push('');
  }

  return sections.join('\n').trim() + '\n';
}

export function journalToJson(payload: JournalExportPayload): string {
  return `${JSON.stringify(serializeExportPayload(payload), null, 2)}\n`;
}

function escapePdfString(text: string): string {
  const winAnsi: Record<string, string> = {
    Ä: '\\304',
    Ö: '\\326',
    Å: '\\305',
    ä: '\\344',
    ö: '\\366',
    å: '\\345',
    Ü: '\\334',
    ü: '\\374',
    É: '\\311',
    é: '\\351',
    '—': '--',
    '–': '-',
    '“': '"',
    '”': '"',
    '‘': "'",
    '’': "'",
    '…': '...',
  };

  return [...text]
    .map(char => {
      if (winAnsi[char]) return winAnsi[char];
      const code = char.charCodeAt(0);
      if (char === '\\' || char === '(' || char === ')') return `\\${char}`;
      if (code >= 32 && code <= 126) return char;
      if (code <= 255) return `\\${code.toString(8).padStart(3, '0')}`;
      return '?';
    })
    .join('');
}

function wrapPdfLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

export function journalToPdf(payload: JournalExportPayload): Uint8Array {
  const data = serializeExportPayload(payload);
  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 54;
  const lineHeight = 14;
  const maxChars = 88;
  const contentStreams: string[] = [];

  let y = pageHeight - margin;
  let commands: string[] = [];

  const flushPage = () => {
    commands.push('ET');
    contentStreams.push(commands.join('\n'));
    commands = [];
    y = pageHeight - margin;
  };

  const ensurePage = () => {
    if (commands.length === 0) {
      commands.push('BT');
      commands.push('/F1 12 Tf');
    }
  };

  const addLine = (text: string, fontSize = 12, gap = lineHeight) => {
    ensurePage();
    if (y < margin + gap) {
      flushPage();
      ensurePage();
    }
    commands.push(`/F1 ${fontSize} Tf`);
    commands.push(`1 0 0 1 ${margin} ${y} Tm`);
    commands.push(`(${escapePdfString(text)}) Tj`);
    y -= gap;
  };

  addLine('Journario export', 18, 22);
  addLine(`Exported: ${data.exportedAt}`, 10, 20);

  if (data.journal.length === 0) {
    addLine('No journal entries.');
  }

  for (const entry of data.journal) {
    addLine(entry.title || 'Untitled', 14, 18);
    addLine(`Date: ${formatDisplayDate(entry.createdAt)}`, 10, 14);
    if (entry.mood) addLine(`Mood: ${entry.mood}`, 10, 14);
    if (entry.tags && entry.tags.length > 0) addLine(`Tags: ${entry.tags.join(', ')}`, 10, 14);
    y -= 4;
    const body = entry.content || '';
    for (const paragraph of body.split(/\n+/)) {
      for (const line of wrapPdfLines(paragraph, maxChars)) {
        addLine(line, 11, 14);
      }
      y -= 4;
    }
    y -= 8;
  }

  if (commands.length > 0) flushPage();
  if (contentStreams.length === 0) {
    contentStreams.push('BT\n/F1 12 Tf\n1 0 0 1 54 738 Tm\n(Journario export) Tj\nET');
  }

  const objects: string[] = [];
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');

  const pageIds = contentStreams.map((_, index) => 3 + index * 2);
  const kids = pageIds.map(id => `${id} 0 R`).join(' ');
  objects.push(`<< /Type /Pages /Kids [${kids}] /Count ${contentStreams.length} >>`);

  contentStreams.forEach((stream, index) => {
    const pageId = 3 + index * 2;
    const contentId = pageId + 1;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${3 + contentStreams.length * 2} 0 R >> >> >>`
    );
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });

  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');

  let offset = 0;
  const header = '%PDF-1.4\n';
  const chunks: string[] = [header];
  offset += header.length;
  const xref = [0];

  objects.forEach((object, index) => {
    xref.push(offset);
    const body = `${index + 1} 0 obj\n${object}\nendobj\n`;
    chunks.push(body);
    offset += body.length;
  });

  const xrefStart = offset;
  const xrefLines = [
    'xref',
    `0 ${objects.length + 1}`,
    '0000000000 65535 f ',
    ...xref.slice(1).map(value => `${String(value).padStart(10, '0')} 00000 n `),
  ];
  const xrefBlock = `${xrefLines.join('\n')}\n`;
  chunks.push(xrefBlock);
  chunks.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );

  return new TextEncoder().encode(chunks.join(''));
}

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
