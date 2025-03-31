'use client';

import React from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

interface ErrorDisplayProps {
  message: string;
  className?: string;
  returnUrl?: string;
  returnLabel?: string;
  colorScheme?: 'teal' | 'rose' | 'gray' | 'indigo';
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  message,
  className,
  returnUrl = '/',
  returnLabel = 'Return',
  colorScheme = 'teal',
}) => {
  const getColorClasses = () => {
    switch (colorScheme) {
      case 'rose':
        return {
          card: 'from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-rose-100/50 dark:shadow-rose-900/30',
          text: 'text-rose-600/70 dark:text-rose-200/70',
          button: 'text-rose-700 dark:text-rose-200 hover:text-rose-800 dark:hover:text-rose-100',
        };
      case 'gray':
        return {
          card: 'from-gray-50 to-gray-100/50 dark:from-gray-900/20 dark:to-gray-800/10 shadow-gray-100/50 dark:shadow-gray-900/30',
          text: 'text-gray-600/70 dark:text-gray-200/70',
          button: 'text-gray-700 dark:text-gray-200 hover:text-gray-800 dark:hover:text-gray-100',
        };
      case 'indigo':
        return {
          card: 'from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-800/10 shadow-indigo-100/50 dark:shadow-indigo-900/30',
          text: 'text-indigo-600/70 dark:text-indigo-200/70',
          button:
            'text-indigo-700 dark:text-indigo-200 hover:text-indigo-800 dark:hover:text-indigo-100',
        };
      case 'teal':
      default:
        return {
          card: 'from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-teal-100/50 dark:shadow-teal-900/30',
          text: 'text-teal-600/70 dark:text-teal-200/70',
          button: 'text-teal-700 dark:text-teal-200 hover:text-teal-800 dark:hover:text-teal-100',
        };
    }
  };

  const colors = getColorClasses();

  return (
    <div className={`container mx-auto px-4 py-8 space-y-8 max-w-3xl ${className || ''}`}>
      <Card className={`bg-gradient-to-br ${colors.card} shadow-lg rounded-2xl border-none`}>
        <CardContent className="p-6">
          <div className="text-center py-8">
            <p className={colors.text}>{message}</p>
            <Link href={returnUrl}>
              <Button variant="text" className={`mt-4 ${colors.button}`}>
                {returnLabel}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Add styles to handle animations
const styles = `
@keyframes slide-in {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.animate-slide-in {
  animation: slide-in 0.3s ease-out forwards;
}
`;

// Add the styles to the head
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = styles;
  document.head.appendChild(styleElement);
}
