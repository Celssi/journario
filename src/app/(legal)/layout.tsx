'use client';

import React from 'react';

import { ThemeProvider } from '@/context/ThemeContext';

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="flex flex-col min-h-screen relative bg-background">
        <main className="flex-grow">{children}</main>
      </div>
    </ThemeProvider>
  );
}
