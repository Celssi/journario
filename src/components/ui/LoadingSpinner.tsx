import React from 'react';

import { useTranslation } from '@/hooks/useTranslation';

interface LoadingSpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: 'teal' | 'rose' | 'indigo';
  showText?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  className = '',
  size = 'md',
  color = 'teal',
  showText = true,
}) => {
  const { t } = useTranslation();

  // Size classes
  const sizeClasses = {
    sm: 'h-8 w-8 border-2',
    md: 'h-12 w-12 border-t-2 border-b-2',
    lg: 'h-16 w-16 border-t-3 border-b-3',
  };

  // Color classes
  const colorClasses = {
    teal: 'border-teal-400 dark:border-teal-300',
    rose: 'border-rose-400 dark:border-rose-300',
    indigo: 'border-indigo-400 dark:border-indigo-300',
  };

  // Text color classes
  const textColorClasses = {
    teal: 'text-teal-600/70 dark:text-teal-200/70',
    rose: 'text-rose-600/70 dark:text-rose-200/70',
    indigo: 'text-indigo-600/70 dark:text-indigo-200/70',
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="text-center">
        <div
          className={`animate-spin rounded-full ${sizeClasses[size]} ${colorClasses[color]} mx-auto`}
        ></div>
        {showText && <p className={`mt-4 ${textColorClasses[color]}`}>{t('common.loading')}</p>}
      </div>
    </div>
  );
};
