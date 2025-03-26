'use client';

import { useEffect, useState } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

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
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 shadow-lg border-t border-gray-200 dark:border-gray-800 z-50">
      <div className="container mx-auto px-4 py-4 md:py-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Cookie Consent
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              We use cookies to enhance your browsing experience, analyze site traffic, and
              personalize content. By clicking "Accept All", you consent to our use of cookies. You
              can read more in our{' '}
              <Link href="/cookie-policy" className="text-blueGray-dark hover:underline">
                Cookie Policy
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={acceptEssential}>
              Essential Only
            </Button>
            <Button variant="primary" onClick={acceptAll}>
              Accept All
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
