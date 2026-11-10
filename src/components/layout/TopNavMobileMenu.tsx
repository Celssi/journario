'use client';

import { User as FirebaseUser, signOut } from 'firebase/auth';
import { LogOut, User } from 'lucide-react';

import Link from 'next/link';

import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { auth } from '@/lib/firebase';

interface TopNavMobileMenuProps {
  user: FirebaseUser | null | undefined;
  isActive: (path: string) => string;
  theme: string;
  toggleTheme: () => void;
  onClose: () => void;
  t: (key: string) => string;
}

export function TopNavMobileMenu({
  user,
  isActive,
  theme,
  toggleTheme,
  onClose,
  t,
}: TopNavMobileMenuProps) {
  return (
    <div id="mobile-menu" className="md:hidden py-4">
      <nav className="space-y-4">
        {user ? (
          <>
            <Link href="/app" className={`block ${isActive('/app')}`} onClick={onClose}>
              {t('navigation.topNav.dashboard')}
            </Link>
            <Link
              href="/app/journal"
              className={`block ${isActive('/app/journal')}`}
              onClick={onClose}
            >
              {t('navigation.topNav.journal')}
            </Link>
            <Link href="/app/tasks" className={`block ${isActive('/app/tasks')}`} onClick={onClose}>
              {t('navigation.topNav.tasks')}
            </Link>
            <Link href="/app/tags" className={`block ${isActive('/app/tags')}`} onClick={onClose}>
              {t('navigation.topNav.tags')}
            </Link>
            <Link
              href="/app/analytics"
              className={`block ${isActive('/app/analytics')}`}
              onClick={onClose}
            >
              {t('navigation.topNav.analytics')}
            </Link>
          </>
        ) : (
          <>
            <Link href="/home" className={`block ${isActive('/home')}`} onClick={onClose}>
              {t('navigation.topNav.frontpage')}
            </Link>
            <Link href="/pricing" className={`block ${isActive('/pricing')}`} onClick={onClose}>
              {t('navigation.topNav.pricing')}
            </Link>
          </>
        )}
        {user ? (
          <>
            <Link href="/profile" className={`block ${isActive('/profile')}`} onClick={onClose}>
              <div className="flex items-center gap-2">
                <User className="hidden w-4 h-4" />
                {t('navigation.topNav.profile')}
              </div>
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut(auth);
                onClose();
              }}
              className={`block w-full text-left ${isActive('/logout')}`}
            >
              <div className="flex items-center gap-2">
                <LogOut className="hidden w-4 h-4" />
                {t('navigation.topNav.logout')}
              </div>
            </button>
          </>
        ) : (
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-200"
            onClick={onClose}
          >
            {t('navigation.topNav.login')}
          </Link>
        )}
      </nav>

      <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-200 dark:border-slate-700">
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
    </div>
  );
}
