'use client';

import { User as FirebaseUser, signOut } from 'firebase/auth';
import { LogOut, User } from 'lucide-react';

import Link from 'next/link';

import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { auth } from '@/lib/firebase';

interface TopNavDesktopProps {
  user: FirebaseUser | null | undefined;
  isActive: (path: string) => string;
  theme: string;
  toggleTheme: () => void;
  t: (key: string) => string;
}

export function TopNavDesktop({ user, isActive, theme, toggleTheme, t }: TopNavDesktopProps) {
  return (
    <div className="hidden md:flex items-center space-x-8">
      <nav className="flex items-center space-x-8">
        {user ? (
          <>
            <Link href="/app" className={isActive('/app')}>
              {t('navigation.topNav.dashboard')}
            </Link>
            <Link href="/app/journal" className={isActive('/app/journal')}>
              {t('navigation.topNav.journal')}
            </Link>
            <Link href="/app/tasks" className={isActive('/app/tasks')}>
              {t('navigation.topNav.tasks')}
            </Link>
            <Link href="/app/tags" className={isActive('/app/tags')}>
              {t('navigation.topNav.tags')}
            </Link>
            <Link href="/app/analytics" className={isActive('/app/analytics')}>
              {t('navigation.topNav.analytics')}
            </Link>
          </>
        ) : (
          <>
            <Link href="/home" className={isActive('/home')}>
              {t('navigation.topNav.frontpage')}
            </Link>
            <Link href="/pricing" className={isActive('/pricing')}>
              {t('navigation.topNav.pricing')}
            </Link>
          </>
        )}
      </nav>

      {user ? (
        <>
          <Link
            href="/profile"
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
          >
            <User className="w-4 h-4" />
            {t('navigation.topNav.profile')}
          </Link>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" />
            {t('navigation.topNav.logout')}
          </button>
        </>
      ) : (
        <Link
          href="/login"
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors duration-200"
        >
          {t('navigation.topNav.login')}
        </Link>
      )}

      <button
        type="button"
        onClick={() => toggleTheme()}
        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors duration-200"
        aria-label={
          theme === 'dark'
            ? t('navigation.actions.switchToLightMode')
            : t('navigation.actions.switchToDarkMode')
        }
      >
        {theme === 'dark' ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
            />
          </svg>
        )}
      </button>

      <LanguageSwitcher />
    </div>
  );
}
