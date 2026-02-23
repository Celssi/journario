import { ReactNode } from 'react';

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'News - Journario',
  description: 'Latest updates and news about Journario',
  openGraph: {
    title: 'News - Journario',
    description: 'Latest updates and news about Journario',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Journario News',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'News - Journario',
    description: 'Latest updates and news about Journario',
    images: ['/logo.png'],
  },
};

export default function NewsLayout({ children }: { children: ReactNode }) {
  return children;
}
