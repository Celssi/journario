'use client';

import React from 'react';

import { BackgroundOverlay } from '@/components/ui/BackgroundOverlay';
import { ThemeProvider } from '@/context/ThemeContext';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="relative min-h-screen">
        <BackgroundOverlay />
        <div className="relative z-0 min-h-screen bg-white dark:bg-neutral-900 backdrop-blur-[2px]">
          {children}
        </div>
      </div>
    </ThemeProvider>
  );
}
