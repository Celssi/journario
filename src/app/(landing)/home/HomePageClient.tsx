'use client';

import { LandingContent } from '@/components/landing/LandingContent';
import { useAuthUser } from '@/hooks/useAuthUser';

export function HomePageClient() {
  const { user } = useAuthUser();

  return <LandingContent user={user} />;
}
