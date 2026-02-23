'use client';

import { reaction } from 'mobx';
import { observer } from 'mobx-react-lite';

import { useEffect } from 'react';

import { showError, showInfo, showWarning } from '@/lib/toast';
import { ErrorStore } from '@/stores';

/**
 * This component observes the ErrorStore and displays errors as toast notifications.
 * Uses MobX reaction() to observe new errors as they are added.
 */
export const ErrorHandler = observer(() => {
  useEffect(() => {
    const dispose = reaction(
      () => ErrorStore.errors.filter(error => !error.handled),
      unhandledErrors => {
        unhandledErrors.forEach(error => {
          error.handled = true;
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
      },
      { fireImmediately: true }
    );

    return () => dispose();
  }, []);

  return null;
});
