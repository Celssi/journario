import { SearchX } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';

interface SearchEmptyStateProps {
  /** Current search text; when non-empty the message names it. */
  query?: string;
  /** True when other filters (tag, mood, date…) narrow the list. */
  hasFilters?: boolean;
  onClearSearch?: () => void;
  onClearFilters?: () => void;
  className?: string;
}

/**
 * Empty state shown when a search or filter matched nothing, so it never reads
 * like the account has no data at all.
 */
export function SearchEmptyState({
  query,
  hasFilters = false,
  onClearSearch,
  onClearFilters,
  className,
}: SearchEmptyStateProps) {
  const { t } = useTranslation();
  const trimmed = query?.trim() ?? '';

  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700',
        className
      )}
    >
      <SearchX className="h-8 w-8 text-slate-400 dark:text-slate-500" aria-hidden />
      <p className="text-base font-medium text-slate-800 dark:text-slate-100">
        {trimmed
          ? t('common.search.noResultsFor', { query: trimmed })
          : t('common.search.noFilterResults')}
      </p>
      <p className="max-w-sm text-sm text-slate-600 dark:text-slate-300">
        {trimmed ? t('common.search.hint') : t('common.search.filterHint')}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {trimmed && onClearSearch && (
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            {t('common.search.clear')}
          </Button>
        )}
        {hasFilters && onClearFilters && (
          <Button variant="text" size="sm" onClick={onClearFilters}>
            {t('common.search.clearFilters')}
          </Button>
        )}
      </div>
    </div>
  );
}
