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
