import { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface EmptyStateProps {
  className?: string;
  /** Wrapped in a paragraph with default muted colors unless overridden via `messageClassName`. */
  message?: ReactNode;
  messageClassName?: string;
  children?: ReactNode;
}

export function EmptyState({ className, message, messageClassName, children }: EmptyStateProps) {
  return (
    <div className={cn('py-8 text-center', className)}>
      {message != null && message !== '' && (
        <p className={cn('text-slate-600 dark:text-slate-300', messageClassName)}>{message}</p>
      )}
      {children}
    </div>
  );
}
