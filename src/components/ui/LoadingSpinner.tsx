import React from 'react';

import { useTranslation } from '@/hooks/useTranslation';

interface LoadingSpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'rose' | 'indigo' | 'earth';
  showText?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  className = '',
  size = 'md',
  color = 'blue',
  showText = true,
}) => {
  const { t } = useTranslation();

  const sizeClasses = {
    sm: 'h-8 w-8 border-2',
    md: 'h-12 w-12 border-t-2 border-b-2',
    lg: 'h-16 w-16 border-t-3 border-b-3',
  };

  const colorClasses = {
    blue: 'border-blue-500 dark:border-blue-400',
    rose: 'border-rose-400 dark:border-rose-300',
    indigo: 'border-indigo-400 dark:border-indigo-300',
    earth: 'border-amber-700 dark:border-amber-500',
  };

  const textColorClasses = {
    blue: 'text-blue-600/70 dark:text-blue-300/70',
    rose: 'text-rose-600/70 dark:text-rose-200/70',
    indigo: 'text-indigo-600/70 dark:text-indigo-200/70',
    earth: 'text-amber-900/70 dark:text-amber-200/70',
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
