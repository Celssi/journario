'use client';

import { observer } from 'mobx-react-lite';

import { useEffect } from 'react';

import { showError, showInfo, showWarning } from '@/lib/toast';
import { ErrorStore } from '@/stores';

/**
 * This component observes the ErrorStore and displays errors as toast notifications
 */
export const ErrorHandler = observer(() => {
  useEffect(() => {
    // Process all unhandled errors
    const unhandledErrors = ErrorStore.errors.filter(error => !error.handled);

    unhandledErrors.forEach(error => {
      // Mark as handled
      error.handled = true;

      // Display the appropriate toast based on severity
      switch (error.severity) {
        case 'error':
          showError(error.message);
          break;
        case 'warning':
          showWarning(error.message);
          break;
        case 'info':
          showInfo(error.message);
          break;
        default:
          showError(error.message);
      }
    });
  }, []); // Empty dependency array since MobX will handle the reactivity

  // This is a background component, it doesn't render anything
  return null;
});
