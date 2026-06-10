import type { Metadata } from 'next';

import { HomePageClient } from './HomePageClient';

export const metadata: Metadata = {
  title: 'Home | Journario',
  description: 'Your personal journal and task manager for mindful productivity.',
};

export default function HomePage() {
  return <HomePageClient />;
}
