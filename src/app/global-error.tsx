'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Global application error:', error);
    }
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-white dark:bg-neutral-900 text-gray-900 dark:text-gray-100 flex flex-col items-center justify-center p-4 font-sans">
        <div className="max-w-md text-center">
          <h1 className="mb-4 text-2xl font-bold">Something went wrong</h1>
          <p className="mb-8 text-gray-600 dark:text-gray-400">
            A critical error occurred. Please refresh the page or try again later.
          </p>
          <button
            onClick={reset}
            className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
