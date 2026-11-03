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
      <div className="container mx-auto flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 sm:flex-nowrap sm:justify-between sm:py-3">
        <p className="min-w-0 flex-1 basis-full text-[13px] leading-snug text-slate-700 sm:basis-auto sm:text-sm dark:text-slate-200">
          <span className="font-semibold text-slate-900 dark:text-white">
            {t('cookieConsent.title')}
          </span>{' '}
          <span className="hidden sm:inline">{t('cookieConsent.description')} </span>
          <Link
            href="/cookie-policy"
            className="font-medium text-blue-700 underline underline-offset-2 sm:no-underline sm:hover:underline dark:text-blue-300"
          >
            {t('cookieConsent.policyLink')}
          </Link>
        </p>
        <div className="flex w-full shrink-0 gap-2 sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            className="h-10 min-h-10 flex-1 sm:h-9 sm:min-h-9 sm:flex-none"
            onClick={acceptEssential}
          >
            {t('cookieConsent.buttons.essential')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="h-10 min-h-10 flex-1 sm:h-9 sm:min-h-9 sm:flex-none"
            onClick={acceptAll}
          >
            {t('cookieConsent.buttons.acceptAll')}
          </Button>
        </div>
      </div>
    </div>
  );
}
