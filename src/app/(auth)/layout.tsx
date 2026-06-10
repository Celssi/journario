import type { Metadata } from 'next';

import { AuthLayoutClient } from './AuthLayoutClient';

export const metadata: Metadata = {
  title: {
    default: 'Authentication | Journario',
    template: '%s | Journario',
  },
  description: 'Sign in or create an account to start your journaling journey.',
  openGraph: {
    title: {
      default: 'Authentication | Journario',
      template: '%s | Journario',
    },
    description: 'Sign in or create an account to start your journaling journey.',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Journario Authentication',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Authentication | Journario',
    description: 'Sign in or create an account to start your journaling journey.',
    images: ['/logo.png'],
  },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthLayoutClient>{children}</AuthLayoutClient>;
}
