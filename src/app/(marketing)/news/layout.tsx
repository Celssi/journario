import { ReactNode } from 'react';

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'News - Journario',
  description: 'Latest updates and news about Journario',
};

export default function NewsLayout({ children }: { children: ReactNode }) {
  return children;
}
