'use client';

import React from 'react';

import { BackgroundOverlay } from '@/components/ui/BackgroundOverlay';
import { ThemeProvider } from '@/context/ThemeContext';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="relative min-h-screen">
        <BackgroundOverlay blur />
        {children}
      </div>
    </ThemeProvider>
  );
}
