import { redirect } from 'next/navigation';

import { getPatreonAuthUrl } from '@/lib/patreon';

export async function GET() {
  const authUrl = getPatreonAuthUrl();
  redirect(authUrl);
}
