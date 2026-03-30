'use client';

import React, { ButtonHTMLAttributes, forwardRef } from 'react';

import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    // Base button styles
    const baseStyles =
      'inline-flex items-center justify-center whitespace-nowrap overflow-hidden text-ellipsis rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none shadow-sm hover:shadow-md transform hover:scale-105';

    // Variant styles
    const variantStyles = {
      primary:
        'bg-earth-primary dark:bg-earth-primary-dark text-white hover:bg-earth-primary/90 dark:hover:bg-earth-primary-dark/90',
      secondary:
        'bg-earth-secondary dark:bg-earth-secondary-dark text-white hover:bg-earth-secondary/90 dark:hover:bg-earth-secondary-dark/90',
      outline:
        'bg-white/80 dark:bg-gray-800/90 border-2 border-earth-primary dark:border-earth-accent dark:text-earth-accent text-earth-primary hover:bg-earth-primary/10 dark:hover:bg-earth-accent/10',
      text: 'bg-transparent text-gray-800 dark:text-white hover:bg-earth-primary/10 dark:hover:bg-earth-primary-dark/10 shadow-none hover:shadow-none',
    };

    // Size styles
    const sizeStyles = {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4',
      lg: 'h-12 px-6 text-lg',
    };

    return (
      <button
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
            Loading...
          </>
        ) : (
          <>{children}</>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
export { Button };
