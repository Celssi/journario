/** Shared pill styles for journal tags and similar chips (cycles by index). */
export const TAG_CHIP_BASE =
  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium';

const TAG_CHIP_VARIANTS = [
  'bg-blue-600/15 text-blue-600 dark:bg-blue-400/20 dark:text-blue-400',
  'bg-violet-600/15 text-violet-600 dark:bg-violet-400/20 dark:text-violet-400',
  'bg-amber-500/20 text-amber-600 dark:bg-amber-400/20 dark:text-amber-400',
] as const;

export function tagChipClassName(index: number): string {
  return `${TAG_CHIP_BASE} ${TAG_CHIP_VARIANTS[index % TAG_CHIP_VARIANTS.length]}`;
}
