/**
 * Shared look for the prominent single-line fields at the top of app pages
 * (journal search, tasks quick-add, tags search). Keep these in one place so the
 * pages do not drift apart again.
 */

/** Outer box: border, radius, padding, shadow, hover and focus states. */
export const prominentFieldShellClass =
  'flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-4 pr-1.5 shadow-sm transition-[border-color,box-shadow] not-focus-within:hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/15 dark:border-slate-700/80 dark:bg-slate-900/60 dark:not-focus-within:hover:border-slate-600 dark:focus-within:border-blue-400 dark:focus-within:ring-blue-400/15';

/** Bare input inside the shell: height, font and placeholder. */
export const prominentFieldInputClass =
  'h-10 min-w-0 flex-1 bg-transparent text-base text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-400';

/** Leading icon inside the shell. */
export const prominentFieldIconClass =
  'pointer-events-none h-4 w-4 flex-shrink-0 text-slate-400 dark:text-slate-500';
