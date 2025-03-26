'use client';

import { BookOpen } from 'lucide-react';

import React from 'react';

export default function Changelog() {
  return (
    <div className="relative min-h-screen">
      {/* Background Image with Overlay */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: 'url("/background.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/70 to-white/80 dark:from-black/80 dark:via-black/70 dark:to-black/80 backdrop-blur-sm" />
      </div>

      {/* Content */}
      <div className="relative z-0 container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex flex-col items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <BookOpen className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              Journario
            </h1>
          </div>
          <h2 className="text-2xl text-gray-600 dark:text-gray-300">Changelog</h2>
        </div>

        <div className="space-y-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          {/* Version 0.1.0 */}
          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <div className="flex items-center gap-4 mb-4">
              <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
                Version 0.1.0
              </h2>
              <span className="text-sm text-gray-500 dark:text-gray-400">March 2024</span>
            </div>
            <div className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                First version of Journario released! This initial release includes:
              </p>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li className="pl-4">• Basic journal entry creation and management</li>
                <li className="pl-4">• User authentication and account management</li>
                <li className="pl-4">• Dark mode support</li>
                <li className="pl-4">• Responsive design for all devices</li>
                <li className="pl-4">• Basic search functionality</li>
              </ul>
            </div>
          </section>

          {/* Future versions will be added here */}
          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              Future Updates
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              We're constantly working on improving Journario. Stay tuned for more features and
              improvements in future updates!
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
