'use client';

import dynamic from 'next/dynamic';

export const MoodDistributionPieCard = dynamic(
  () =>
    import('./MoodDistributionPieChart').then(module => ({
      default: module.MoodDistributionPieCard,
    })),
  { ssr: false }
);
