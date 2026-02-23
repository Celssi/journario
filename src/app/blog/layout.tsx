import { ReactNode } from 'react';

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blog | Journario',
  description: 'Read our latest articles about journaling, personal growth, and mental well-being.',
  openGraph: {
    title: 'Blog | Journario',
    description:
      'Read our latest articles about journaling, personal growth, and mental well-being.',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Journario Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog | Journario',
    description:
      'Read our latest articles about journaling, personal growth, and mental well-being.',
    images: ['/logo.png'],
  },
};

export default function BlogLayout({ children }: { children: ReactNode }) {
  return children;
}
