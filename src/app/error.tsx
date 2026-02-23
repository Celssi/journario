'use client';

import { useEffect } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Application error:', error);
    }
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-800 dark:text-gray-100">
          Something went wrong
        </h1>
        <p className="mb-8 text-gray-600 dark:text-gray-400">
          We encountered an unexpected error. Please try again.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button onClick={reset} variant="primary">
            Try again
          </Button>
          <Link href="/">
            <Button variant="outline">Go to home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
