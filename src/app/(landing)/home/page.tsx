import type { Metadata } from 'next';

import { serverPageTitle } from '@/i18n/serverTitle';

import { HomePageClient } from './HomePageClient';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: await serverPageTitle('home'),
    description: 'Your personal journal and task manager for mindful productivity.',
  };
}

export default function HomePage() {
  return <HomePageClient />;
}
