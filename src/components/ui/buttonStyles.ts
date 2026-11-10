import { cn } from '@/lib/utils';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'outlineAccent' | 'text' | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

const baseStyles =
  'inline-flex items-center justify-center whitespace-nowrap overflow-hidden text-ellipsis rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 disabled:pointer-events-none disabled:shadow-none cursor-pointer';

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-sm hover:shadow dark:bg-blue-500 dark:hover:bg-blue-600 disabled:bg-slate-200 disabled:text-slate-600 dark:disabled:bg-slate-700 dark:disabled:text-slate-300',
  secondary:
    'bg-violet-600 text-white hover:bg-violet-700 active:bg-violet-800 shadow-sm hover:shadow dark:bg-violet-500 dark:hover:bg-violet-600 disabled:bg-slate-200 disabled:text-slate-600 dark:disabled:bg-slate-700 dark:disabled:text-slate-300',
  outline:
    'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 active:bg-slate-100 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700 disabled:text-slate-500 dark:disabled:text-slate-400',
  outlineAccent:
    'border border-blue-600 bg-white text-blue-600 hover:bg-blue-50 active:bg-blue-100/80 dark:border-blue-500 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-blue-500/10 dark:active:bg-blue-500/15 disabled:border-slate-300 disabled:text-slate-500 dark:disabled:border-slate-600 dark:disabled:text-slate-400',
  text: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 disabled:text-slate-500',
  danger:
    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-sm dark:bg-red-500 dark:hover:bg-red-600 disabled:bg-red-100 disabled:text-red-800 dark:disabled:bg-red-950/70 dark:disabled:text-red-200',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 min-h-11 px-3 text-sm gap-1.5 sm:min-h-0',
  md: 'h-10 px-4 gap-2',
  lg: 'h-12 px-6 text-lg gap-2',
};

/** Class string for elements that should look like a Button (e.g. links), so we never nest <button> inside <a>. */
export function buttonClassName(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string
) {
  return cn(baseStyles, variantStyles[variant], sizeStyles[size], className);
}
