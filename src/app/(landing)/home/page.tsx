'use client';

import { useAuthState } from 'react-firebase-hooks/auth';

import { LandingContent } from '@/components/landing/LandingContent';
import { auth } from '@/lib/firebase';

export default function HomePage() {
  const [user] = useAuthState(auth);

  return <LandingContent user={user} />;
}
