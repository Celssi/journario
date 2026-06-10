import type { Metadata } from 'next';

import { RootPageClient } from './RootPageClient';

export const metadata: Metadata = {
  title: 'Journario - Journal and Task App',
  description: 'Organize your thoughts, track tasks, and build better habits with Journario.',
};

export default function RootPage() {
  return <RootPageClient />;
}
