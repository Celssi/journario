'use client';

import React from 'react';

import { ThemeProvider } from '@/context/ThemeContext';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="relative min-h-screen bg-background">{children}</div>
    </ThemeProvider>
  );
}
