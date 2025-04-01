'use client';

import { ReactNode } from 'react';

export interface BackgroundOverlayProps {
  imagePath?: string;
  children?: ReactNode;
  blur?: boolean;
  className?: string;
}

export function BackgroundOverlay({
  imagePath = '/background.jpg',
  children,
  blur = false,
  className = '',
}: BackgroundOverlayProps) {
  return (
    <>
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: `url("${imagePath}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          ...(blur ? { filter: 'blur(2px)' } : {}),
        }}
      >
        <div className={`absolute inset-0 bg-gradient-to-br from-white/80 via-white/70 to-white/80 dark:from-black/80 dark:via-black/70 dark:to-black/80 backdrop-blur-sm ${className}`} />
      </div>
      {children}
    </>
  );
} 