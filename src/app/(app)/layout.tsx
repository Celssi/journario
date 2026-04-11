'use client';

import React from 'react';

import { ThemeProvider } from '@/context/ThemeContext';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="relative h-full min-h-0 bg-background">{children}</div>
    </ThemeProvider>
  );
}
