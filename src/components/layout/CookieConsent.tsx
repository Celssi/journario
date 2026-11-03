'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';

const COOKIE_BANNER_HEIGHT_VAR = '--cookie-banner-height';

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!isVisible) {
      root.style.removeProperty(COOKIE_BANNER_HEIGHT_VAR);
      return;
    }

    const el = bannerRef.current;
    if (!el) return;

    const syncHeight = () => {
      root.style.setProperty(COOKIE_BANNER_HEIGHT_VAR, `${el.offsetHeight}px`);
    };

    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty(COOKIE_BANNER_HEIGHT_VAR);
    };
  }, [isVisible]);

  useEffect(() => {
    if (!localStorage.getItem('cookieConsent')) {
      setIsVisible(true);
    }
  }, []);

  useEffect(() => {
    const cookieSettingsBtn = document.getElementById('cookie-settings');
    if (!cookieSettingsBtn) return;

    const showBanner = () => {
      setIsVisible(true);
    };

    cookieSettingsBtn.addEventListener('click', showBanner);
    return () => {
      cookieSettingsBtn.removeEventListener('click', showBanner);
    };
  }, []);

  const acceptAll = () => {
    localStorage.setItem('cookieConsent', 'all');
    setIsVisible(false);
  };

  const acceptEssential = () => {
    localStorage.setItem('cookieConsent', 'essential');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      ref={bannerRef}
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white shadow-lg dark:border-neutral-800 dark:bg-neutral-900 pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="container mx-auto flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="text-sm text-gray-700 dark:text-gray-300">
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {t('cookieConsent.title')}
          </span>{' '}
          {t('cookieConsent.description')}{' '}
          <Link
            href="/cookie-policy"
            className="font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
          >
            {t('cookieConsent.policyLink')}
          </Link>
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
          <Button variant="outline" size="sm" className="min-h-11" onClick={acceptEssential}>
            {t('cookieConsent.buttons.essential')}
          </Button>
          <Button variant="primary" size="sm" className="min-h-11" onClick={acceptAll}>
            {t('cookieConsent.buttons.acceptAll')}
          </Button>
        </div>
      </div>
    </div>
  );
}
