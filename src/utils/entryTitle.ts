import { formatDate } from '@/utils/formatDate';

type DateLike = Date | string | number | { toDate: () => Date } | null | undefined;

/** Title to save for a journal entry: the typed title, or the entry's date when left empty. */
export function resolveEntryTitle(
  input: string | null | undefined,
  entryDate: Date,
  language?: string | null
): string {
  return (input ?? '').trim() || formatDate(entryDate, language);
}

/** True when the title is just the automatic date title (so showing the date again is redundant). */
export function isAutoDateTitle(title: string | null | undefined, createdAt: DateLike): boolean {
  if (!title) return false;
  const normalized = title.trim().toLowerCase();
  const date =
    createdAt && typeof createdAt === 'object' && 'toDate' in createdAt
      ? createdAt.toDate()
      : createdAt
        ? new Date(createdAt as Date)
        : null;
  if (date && !Number.isNaN(date.getTime())) {
    for (const lang of ['fi', 'en']) {
      const formatted = formatDate(date, lang).toLowerCase();
      if (formatted && normalized.endsWith(formatted)) return true;
    }
  }
  // Generic "[weekday] d.m.yyyy" fallback
  return /^[\p{L}]*,?\s*\d{1,2}\.\d{1,2}\.\d{4}$/u.test(normalized);
}

/** Languages whose automatic date title can be regenerated. */
const AUTO_TITLE_LANGUAGES = ['fi', 'en'] as const;

/**
 * Title to save when the entry day changes. An automatic date title is regenerated for
 * the new day; a title the user typed (or an empty one) is kept as is. The title is
 * compared against every supported language, since an entry created in another language
 * still carries its own automatic title.
 */
export function retitledEntryTitle(
  title: string | null | undefined,
  createdAt: Date,
  entryDate: Date,
  language?: string | null
): string {
  const normalized = (title ?? '').trim();
  // An empty title stays empty so the automatic date title is applied on save.
  if (!normalized) return normalized;

  const matchesAutoTitle = AUTO_TITLE_LANGUAGES.some(
    lang => resolveEntryTitle('', createdAt, lang).trim().toLowerCase() === normalized.toLowerCase()
  );
  if (!matchesAutoTitle) return normalized;

  return resolveEntryTitle('', entryDate, language);
}
