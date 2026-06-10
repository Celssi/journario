import type { Metadata } from 'next';

import { PricingPageClient } from './PricingPageClient';

export const metadata: Metadata = {
  title: 'Pricing | Journario',
  description: 'Compare Journario free and premium plans for journaling and task management.',
};

export default function PricingPage() {
  return <PricingPageClient />;
}
