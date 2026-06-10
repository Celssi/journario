import type { Metadata } from 'next';

import { TermsOfServiceClient } from './TermsOfServiceClient';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Journario Terms of Service: Rules and guidelines for using our service',
};

export default function TermsOfServicePage() {
  return <TermsOfServiceClient />;
}
