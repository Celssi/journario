import type { Metadata } from 'next';

import { CookiePolicyClient } from './CookiePolicyClient';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Journario Cookie Policy: How we use cookies and similar technologies',
};

export default function CookiePolicyPage() {
  return <CookiePolicyClient />;
}
