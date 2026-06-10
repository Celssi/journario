'use client';

import dynamic from 'next/dynamic';

export const MoodTrendChartCard = dynamic(
  () =>
    import('./MoodTrendLineChart').then(module => ({
      default: module.MoodTrendChartCard,
    })),
  { ssr: false }
);
