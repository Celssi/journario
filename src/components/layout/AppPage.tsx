import React from 'react';

import { cn } from '@/lib/utils';

/**
 * Shared content frame for every signed-in page. Its max width and horizontal
 * padding match the TopNav content edges (see APP_FRAME), so headings line up
 * with the logo on every page. `narrow` keeps a reading-width inner column
 * centred inside the frame so headings and content share one axis.
 */
export const APP_FRAME = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

interface AppPageProps {
  children: React.ReactNode;
  className?: string;
  narrow?: boolean;
}

export function AppPage({ children, className, narrow = false }: AppPageProps) {
  return (
    <div className={cn(APP_FRAME, 'py-6 sm:py-8')}>
      <div className={cn('space-y-6 sm:space-y-8', narrow && 'mx-auto max-w-3xl', className)}>
        {children}
      </div>
    </div>
  );
}
