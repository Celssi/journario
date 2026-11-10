'use client';

import React, { ButtonHTMLAttributes } from 'react';

import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'outlineAccent' | 'text' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

const baseStyles =
  'inline-flex items-center justify-center whitespace-nowrap overflow-hidden text-ellipsis rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 disabled:pointer-events-none disabled:shadow-none cursor-pointer';

const variantStyles = {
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

const sizeStyles = {
  sm: 'h-8 min-h-11 px-3 text-sm gap-1.5 sm:min-h-0',
  md: 'h-10 px-4 gap-2',
  lg: 'h-12 px-6 text-lg gap-2',
};

/** Class string for elements that should look like a Button (e.g. links), so we never nest <button> inside <a>. */
export function buttonClassName(
  variant: NonNullable<ButtonProps['variant']> = 'primary',
  size: NonNullable<ButtonProps['size']> = 'md',
  className?: string
) {
  return cn(baseStyles, variantStyles[variant], sizeStyles[size], className);
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  type = 'button',
  children,
  ref,
  ...props
}: ButtonProps) {
  const { t } = useTranslation();
  return (
    <button
      type={type}
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
      ref={ref}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <svg
            className="mr-2 h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          {t('common.loading')}
        </>
      ) : (
        <>{children}</>
      )}
    </button>
  );
}
