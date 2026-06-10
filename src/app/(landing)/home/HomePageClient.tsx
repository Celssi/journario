'use client';

import { useAuthState } from 'react-firebase-hooks/auth';

import { LandingContent } from '@/components/landing/LandingContent';
import { auth } from '@/lib/firebase';

export function HomePageClient() {
  const [user] = useAuthState(auth);

  return <LandingContent user={user} />;
}
