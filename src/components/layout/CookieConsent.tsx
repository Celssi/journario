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
    // Check if user has already made a cookie choice
    const cookieConsent = localStorage.getItem('cookieConsent');
    if (!cookieConsent) {
      setIsVisible(true);
    }

    // Add event listener for cookie settings button
    const cookieSettingsBtn = document.getElementById('cookie-settings');
    if (cookieSettingsBtn) {
      cookieSettingsBtn.addEventListener('click', () => {
        setIsVisible(true);
      });
    }

    return () => {
      if (cookieSettingsBtn) {
        cookieSettingsBtn.removeEventListener('click', () => {
          setIsVisible(true);
        });
      }
    };
  }, []);

  const acceptAll = () => {
    localStorage.setItem('cookieConsent', 'all');
    setIsVisible(false);
    // Here you would enable all cookies and tracking
  };

  const acceptEssential = () => {
    localStorage.setItem('cookieConsent', 'essential');
    setIsVisible(false);
    // Here you would disable non-essential cookies and tracking
  };

  if (!isVisible) return null;

  return (
    <div
      ref={bannerRef}
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white shadow-lg dark:border-neutral-800 dark:bg-neutral-900 pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="container mx-auto px-4 py-4 md:py-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {t('cookieConsent.title')}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {t('cookieConsent.description')}{' '}
              <Link href="/cookie-policy" className="text-blueGray-dark hover:underline">
                {t('cookieConsent.policyLink')}
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={acceptEssential}>
              {t('cookieConsent.buttons.essential')}
            </Button>
            <Button variant="primary" onClick={acceptAll}>
              {t('cookieConsent.buttons.acceptAll')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
