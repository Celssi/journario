import { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface FormErrorAlertProps {
  children: ReactNode;
  className?: string;
}

export function FormErrorAlert({ children, className }: FormErrorAlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        'rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/30 dark:bg-red-900/20 dark:text-red-400',
        className
      )}
    >
      {children}
    </div>
  );
}
