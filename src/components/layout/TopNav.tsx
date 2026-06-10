'use client';

import { BookOpen } from 'lucide-react';

import { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { TopNavDesktop } from '@/components/layout/TopNavDesktop';
import { TopNavMobileMenu } from '@/components/layout/TopNavMobileMenu';
import { useTheme } from '@/context/ThemeContext';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';

export function TopNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [user] = useAuthState(auth);
  const { t } = useTranslation();

  const isActive = (path: string) => {
    return pathname === path
      ? 'text-blue-600 dark:text-blue-400 font-semibold'
      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors duration-200';
  };

  return (
    <header className="bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-700/50 backdrop-blur-md sticky top-0 z-50 transition-colors duration-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Link href="/home" className="flex items-center gap-2 group">
              <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400 transition-transform duration-200 group-hover:scale-110" />
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400 pr-4">
                Journario
              </span>
            </Link>
          </div>

          <TopNavDesktop
            user={user}
            isActive={isActive}
            theme={theme}
            toggleTheme={toggleTheme}
            t={t}
          />

          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setIsMenuOpen(open => !open)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
              aria-label={t('navigation.actions.toggleMenu')}
            >
              {isMenuOpen ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-6 h-6"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-6 h-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <TopNavMobileMenu
            user={user}
            isActive={isActive}
            theme={theme}
            toggleTheme={toggleTheme}
            onClose={() => setIsMenuOpen(false)}
            t={t}
          />
        )}
      </div>
    </header>
  );
}
