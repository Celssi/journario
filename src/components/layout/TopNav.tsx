'use client';

import { signOut } from 'firebase/auth';
import { BookOpen, LogOut, User } from 'lucide-react';

import { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { useTheme } from '@/context/ThemeContext';
import { auth } from '@/lib/firebase';
import { useTranslation } from '@/hooks/useTranslation';

export function TopNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [user] = useAuthState(auth);
  const { t } = useTranslation();

  const isActive = (path: string) => {
    return pathname === path
      ? 'text-earth-primary dark:text-earth-primary-dark font-semibold'
      : 'text-gray-600 hover:text-earth-primary dark:text-gray-300 dark:hover:text-earth-primary-dark transition-colors duration-200';
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="bg-white/95 dark:bg-neutral-900 border-b border-gray-300 dark:border-neutral-800 backdrop-blur-sm sticky top-0 z-50 transition-colors duration-300 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Link href="/home" className="flex items-center gap-2 group">
              <BookOpen className="w-6 h-6 text-earth-primary dark:text-earth-primary-dark transition-transform duration-200 group-hover:scale-110" />
              <span className="text-2xl font-bold text-earth-primary dark:text-earth-primary-dark pr-4">
                Journario
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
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
                  <Link href="/news" className={isActive('/news')}>
                    {t('navigation.topNav.news')}
                  </Link>
                  <Link href="/blog" className={isActive('/blog')}>
                    {t('navigation.topNav.blog')}
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/home" className={isActive('/home')}>
                    {t('navigation.topNav.frontpage')}
                  </Link>
                  <Link href="/blog" className={isActive('/blog')}>
                    {t('navigation.topNav.blog')}
                  </Link>
                  <Link href="/news" className={isActive('/news')}>
                    {t('navigation.topNav.news')}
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
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-earth-primary dark:text-gray-300 dark:hover:text-earth-primary-dark transition-colors duration-200"
                >
                  <User className="w-4 h-4" />
                  {t('navigation.topNav.profile')}
                </Link>
                <button
                  onClick={() => signOut(auth)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-earth-primary dark:text-gray-300 dark:hover:text-earth-primary-dark transition-colors duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  {t('navigation.topNav.logout')}
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-earth-primary hover:bg-earth-primary/90 dark:bg-earth-primary-dark dark:hover:bg-earth-primary-dark/90 rounded-md transition-colors duration-200"
              >
                {t('navigation.topNav.login')}
              </Link>
            )}

            <button
              onClick={() => toggleTheme()}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 hover:text-earth-primary dark:text-gray-300 dark:hover:text-earth-primary-dark transition-all duration-200"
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

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="p-2 rounded-md text-gray-600 hover:text-earth-primary dark:text-gray-300 dark:hover:text-earth-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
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

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4">
            <nav className="space-y-4">
              {user ? (
                <>
                  <Link
                    href="/app"
                    className={`block ${isActive('/app')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.dashboard')}
                  </Link>
                  <Link
                    href="/app/journal"
                    className={`block ${isActive('/app/journal')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.journal')}
                  </Link>
                  <Link
                    href="/app/tasks"
                    className={`block ${isActive('/app/tasks')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.tasks')}
                  </Link>
                  <Link
                    href="/app/tags"
                    className={`block ${isActive('/app/tags')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.tags')}
                  </Link>
                  <Link
                    href="/app/analytics"
                    className={`block ${isActive('/app/analytics')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.analytics')}
                  </Link>
                  <Link
                    href="/news"
                    className={`block ${isActive('/news')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.news')}
                  </Link>
                  <Link
                    href="/blog"
                    className={`block ${isActive('/blog')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.blog')}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/home"
                    className={`block ${isActive('/home')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.frontpage')}
                  </Link>
                  <Link
                    href="/blog"
                    className={`block ${isActive('/blog')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.blog')}
                  </Link>
                  <Link
                    href="/news"
                    className={`block ${isActive('/news')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.news')}
                  </Link>
                  <Link
                    href="/pricing"
                    className={`block ${isActive('/pricing')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('navigation.topNav.pricing')}
                  </Link>
                </>
              )}
              {user ? (
                <>
                  <Link
                    href="/profile"
                    className={`block ${isActive('/profile')}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <div className="flex items-center gap-2">
                      <User className="hidden w-4 h-4" />
                      {t('navigation.topNav.profile')}
                    </div>
                  </Link>
                  <button
                    onClick={() => {
                      signOut(auth);
                      setIsMenuOpen(false);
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
                  className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {t('navigation.topNav.login')}
                </Link>
              )}
            </nav>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-surface">
              <button
                onClick={() => toggleTheme()}
                className="p-2 rounded-full hover:bg-surface-2 text-secondary hover:text-primary transition-all duration-200"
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
        )}
      </div>
    </header>
  );
}
