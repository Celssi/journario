'use client';

import { ReactNode, useEffect } from 'react';

import { useRouter } from 'next/navigation';

import { AppShellSkeleton } from '@/components/ui/AppShellSkeleton';
import { useAuthUser } from '@/hooks/useAuthUser';

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuthUser();
  const router = useRouter();

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <AppShellSkeleton />;
  }

  return <div className="relative container mx-auto px-2">{children}</div>;
}
