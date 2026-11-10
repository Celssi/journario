'use client';

import { useState } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { APP_FRAME } from '@/components/layout/AppPage';
import { TopNavDesktop } from '@/components/layout/TopNavDesktop';
import { TopNavMobileMenu } from '@/components/layout/TopNavMobileMenu';
import { BrandMark } from '@/components/ui/BrandMark';
import { useTheme } from '@/context/ThemeContext';
import { useAuthUser } from '@/hooks/useAuthUser';
import { useTranslation } from '@/hooks/useTranslation';

export function TopNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, loading: authLoading } = useAuthUser();
  const { t } = useTranslation();

  const isActive = (path: string) => {
    return pathname === path
      ? 'rounded-lg px-3 py-1.5 text-sm font-semibold text-blue-700 bg-blue-50 dark:bg-blue-400/10 dark:text-blue-300 transition-colors duration-200'
      : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-100 transition-colors duration-200';
  };

  return (
    <header className="bg-white/80 dark:bg-slate-950/80 border-b border-slate-200/70 dark:border-white/[0.06] backdrop-blur-xl sticky top-0 z-50 transition-colors duration-200">
      <div className={APP_FRAME}>
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Link href="/home" className="flex items-center gap-2 group">
              <BrandMark
                size={36}
                priority
                className="transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3"
              />
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400 pr-4">
                Journario
              </span>
            </Link>
          </div>

          {authLoading ? (
            <div className="hidden md:flex items-center gap-6" aria-hidden="true">
              {[0, 1, 2, 3].map(item => (
                <span
                  key={item}
                  className="h-4 w-20 rounded-full bg-slate-200/80 dark:bg-slate-700/60 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <TopNavDesktop
              user={user}
              isActive={isActive}
              theme={theme}
              toggleTheme={toggleTheme}
              t={t}
            />
          )}

          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setIsMenuOpen(open => !open)}
              disabled={authLoading}
              aria-expanded={isMenuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-lg disabled:opacity-50 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
              aria-label={t(
                isMenuOpen ? 'navigation.actions.closeMenu' : 'navigation.actions.openMenu'
              )}
              aria-controls="mobile-menu"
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

        {isMenuOpen && !authLoading && (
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
