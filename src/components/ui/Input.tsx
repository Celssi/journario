'use client';

import React, { InputHTMLAttributes, forwardRef } from 'react';

import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, fullWidth = false, ...props }, ref) => {
    return (
      <div className={cn('flex flex-col gap-1', fullWidth ? 'w-full' : '')}>
        {label && (
          <label
            htmlFor={props.id}
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            {label}
          </label>
        )}
        <input
          className={cn(
            'rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm',
            'focus:border-earth-primary focus:outline-none focus:ring-1 focus:ring-earth-primary dark:focus:border-earth-primary-dark dark:focus:ring-earth-primary-dark',
            'dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100',
            'text-gray-700 dark:text-gray-100',
            'placeholder:text-gray-500 dark:placeholder:text-gray-300',
            'disabled:opacity-75 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-700 dark:disabled:bg-gray-800 dark:disabled:text-gray-400',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
            fullWidth ? 'w-full' : '',
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
