'use client';

import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';

import { ErrorStore } from '@/stores';

interface ErrorDisplayProps {
  className?: string;
  maxErrors?: number;
  autoDismiss?: boolean;
  dismissAfter?: number; // in ms
}

export const ErrorDisplay = observer(
  ({
    className = '',
    maxErrors = 3,
    autoDismiss = true,
    dismissAfter = 5000,
  }: ErrorDisplayProps) => {
    const [dismissedErrors, setDismissedErrors] = useState<Set<string>>(new Set());

    // Get unhandled errors from ErrorStore, filtering out manually dismissed ones
    const errors = ErrorStore.unhandledErrors
      .filter(error => !dismissedErrors.has(error.id))
      .slice(0, maxErrors);

    // Auto-dismiss errors after a timeout
    useEffect(() => {
      if (!autoDismiss) return;

      const timers = errors.map(error => {
        return setTimeout(() => {
          handleDismissError(error.id);
        }, dismissAfter);
      });

      return () => {
        timers.forEach(timer => clearTimeout(timer));
      };
    }, [errors, autoDismiss, dismissAfter]);

    // No errors to display
    if (errors.length === 0) return null;

    // Handle manually dismissing an error
    const handleDismissError = (id: string) => {
      // Add to local dismissed set to prevent flickering during transitions
      setDismissedErrors(prev => new Set([...prev, id]));

      // Mark as handled in the store
      ErrorStore.markAsHandled(id);
    };

    return (
      <div className={`fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md ${className}`}>
        {errors.map(error => (
          <div
            key={error.id}
            className={`p-4 rounded-lg shadow-lg border-l-4 animate-slide-in transition-all
            ${
              error.severity === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-700 dark:text-rose-200'
                : error.severity === 'warning'
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-500 text-amber-700 dark:text-amber-200'
                  : 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-700 dark:text-blue-200'
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <p className="font-medium">
                  {error.severity === 'error'
                    ? 'Error'
                    : error.severity === 'warning'
                      ? 'Warning'
                      : 'Info'}
                </p>
                <p className="mt-1 text-sm">{error.message}</p>
                {error.context && <p className="mt-1 text-xs opacity-70">{error.context}</p>}
              </div>
              <button
                onClick={() => handleDismissError(error.id)}
                className="ml-4 text-gray-400 hover:text-gray-500"
                aria-label="Dismiss"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }
);

// Add styles to handle animations
const styles = `
@keyframes slide-in {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.animate-slide-in {
  animation: slide-in 0.3s ease-out forwards;
}
`;

// Add the styles to the head
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = styles;
  document.head.appendChild(styleElement);
}
