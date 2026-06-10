import type { Metadata } from 'next';

import { LandingPageClient } from './LandingPageClient';

export const metadata: Metadata = {
  title: 'Journario - Journal and Task App',
  description: 'Organize your thoughts, track tasks, and build better habits with Journario.',
};

export default function LandingPage() {
  return <LandingPageClient />;
}
