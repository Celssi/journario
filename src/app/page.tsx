'use client';

import { useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useRouter } from 'next/navigation';

import { LandingContent } from '@/components/landing/LandingContent';
import { BackgroundOverlay } from '@/components/ui/BackgroundOverlay';
import { auth } from '@/lib/firebase';
import { useTranslation } from '@/hooks/useTranslation';

export default function RootPage() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    if (!loading && user) {
      router.push('/app');
    }
  }, [user, loading, router]);

  // Show loading until auth state is resolved to avoid flashing landing page for logged-in users
  if (loading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pineGreen-dark mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            {t('common.loading')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <BackgroundOverlay />
      <LandingContent />
    </div>
  );
}
