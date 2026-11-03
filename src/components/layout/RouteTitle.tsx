'use client';

import { useEffect } from 'react';

import { usePathname } from 'next/navigation';

import { useTranslation } from '@/hooks/useTranslation';
import { formatPageTitle, pageTitleKeyForPath } from '@/utils/pageTitle';

/**
 * Keeps document.title localized and in sync with the current route. Server metadata can't
 * know the visitor's language, so a localized title is (re)applied whenever Next updates it.
 */
export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    if (!title) return;
    const apply = () => {
      if (document.title !== title) document.title = title;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [title]);
}

export function RouteTitle() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const key = pageTitleKeyForPath(pathname);
  useDocumentTitle(key ? formatPageTitle(t(key)) : null);
  return null;
}
