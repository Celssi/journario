import type { Metadata } from 'next';

import { PrivacyPolicyClient } from './PrivacyPolicyClient';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Journario Privacy Policy: How we handle and protect your data',
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyClient />;
}
