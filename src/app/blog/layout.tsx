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
  },
};

export default function BlogLayout({ children }: { children: ReactNode }) {
  return children;
}
