'use client';

import React, { ButtonHTMLAttributes } from 'react';

import { type ButtonSize, type ButtonVariant, buttonClassName } from '@/components/ui/buttonStyles';
import { useTranslation } from '@/hooks/useTranslation';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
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
      className={buttonClassName(variant, size, className)}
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
