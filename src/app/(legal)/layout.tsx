'use client';

import React from 'react';

import { BackgroundOverlay } from '@/components/ui/BackgroundOverlay';
import { ThemeProvider } from '@/context/ThemeContext';

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="flex flex-col min-h-screen relative">
        <BackgroundOverlay blur />
        <main className="flex-grow">{children}</main>
      </div>
    </ThemeProvider>
  );
}
