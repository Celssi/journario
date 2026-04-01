'use client';

import { observer } from 'mobx-react-lite';

import { UIStore } from '@/stores';

interface LoadingIndicatorProps {
  loadingKeys?: string[];
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
  className?: string;
}

export const LoadingIndicator = observer(
  ({
    loadingKeys,
    color = 'blue',
    size = 'md',
    fullScreen = false,
    className = '',
  }: LoadingIndicatorProps) => {
    const isLoading = loadingKeys
      ? loadingKeys.some(key => UIStore.isLoading(key))
      : Object.values(UIStore.loading).some(value => value);

    if (!isLoading) return null;

    const sizeClasses = {
      sm: 'h-4 w-4 border-2',
      md: 'h-8 w-8 border-2',
      lg: 'h-12 w-12 border-4',
    };

    const colorClasses = {
      blue: 'border-t-blue-500 border-r-blue-300 border-b-blue-200 border-l-blue-400',
      rose: 'border-t-rose-500 border-r-rose-300 border-b-rose-200 border-l-rose-400',
      green: 'border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400',
      amber: 'border-t-amber-500 border-r-amber-300 border-b-amber-200 border-l-amber-400',
      purple: 'border-t-purple-500 border-r-purple-300 border-b-purple-200 border-l-purple-400',
      gray: 'border-t-gray-500 border-r-gray-300 border-b-gray-200 border-l-gray-400',
    };

    const spinnerClasses = `animate-spin rounded-full ${sizeClasses[size]} ${colorClasses[color as keyof typeof colorClasses] || colorClasses.blue} ${className}`;

    if (fullScreen) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/5 dark:bg-black/30 backdrop-blur-sm z-50">
          <div className="bg-white/80 dark:bg-slate-800/80 p-5 rounded-xl shadow-xl flex flex-col items-center">
            <div className={spinnerClasses} />
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Loading...</p>
          </div>
        </div>
      );
    }

    return <div className={spinnerClasses} />;
  }
);
