'use client';

import { useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useRouter } from 'next/navigation';

import { LandingContent } from '@/components/landing/LandingContent';
import { BackgroundOverlay } from '@/components/ui/BackgroundOverlay';
import { auth } from '@/lib/firebase';

export default function RootPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/app');
    }
  }, [user, router]);

  if (user) {
    return null;
  }

  return (
    <div className="relative min-h-screen">
      <BackgroundOverlay />
      <LandingContent />
    </div>
  );
}
