export const TAG_COLOR_IDS = [
  'blue',
  'violet',
  'amber',
  'rose',
  'emerald',
  'sky',
  'orange',
  'slate',
] as const;

export type TagColorId = (typeof TAG_COLOR_IDS)[number];

export const TAG_COLOR_STYLES: Record<TagColorId, string> = {
  blue: 'bg-blue-600/15 text-blue-700 dark:bg-blue-400/20 dark:text-blue-300',
  violet: 'bg-violet-600/15 text-violet-700 dark:bg-violet-400/20 dark:text-violet-300',
  amber: 'bg-amber-500/20 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300',
  rose: 'bg-rose-500/15 text-rose-700 dark:bg-rose-400/20 dark:text-rose-300',
  emerald: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300',
  sky: 'bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300',
  orange: 'bg-orange-500/15 text-orange-700 dark:bg-orange-400/20 dark:text-orange-300',
  slate: 'bg-slate-500/15 text-slate-700 dark:bg-slate-400/20 dark:text-slate-300',
};

export const TAG_COLOR_SWATCHES: Record<TagColorId, string> = {
  blue: 'bg-blue-500',
  violet: 'bg-violet-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  orange: 'bg-orange-500',
  slate: 'bg-slate-500',
};

const FALLBACK_COLORS: TagColorId[] = ['blue', 'violet', 'amber'];

export function isTagColorId(value: string | null | undefined): value is TagColorId {
  return Boolean(value && TAG_COLOR_IDS.includes(value as TagColorId));
}

export function resolveTagColorId(
  storedColor: string | null | undefined,
  fallback: number | string = 0
): TagColorId {
  if (isTagColorId(storedColor)) return storedColor;
  const index = typeof fallback === 'string' ? hashTagName(fallback) : fallback;
  return FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

/** Stable, case-insensitive hash so an uncoloured tag gets the same colour everywhere. */
export function hashTagName(name: string): number {
  let hash = 0;
  for (const char of name.trim().toLowerCase()) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

export function replaceTagNames(tags: string[], source: string, target: string): string[] {
  return [...new Set(tags.map(tag => (tag === source ? target : tag)))];
}
