'use client';

import Link from 'next/link';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useTranslation } from '@/hooks/useTranslation';

export function PrivacyDataCard() {
  const { t } = useTranslation();

  return (
    <Card className="border-gray-200 dark:border-gray-800">
      <CardHeader>
        <CardTitle>{t('auth.profile.privacy.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
        <p>{t('auth.profile.privacy.owned')}</p>
        <p>{t('auth.profile.privacy.export')}</p>
        <p>{t('auth.profile.privacy.delete')}</p>
        <Link
          href="/privacy-policy"
          className="inline-block font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
        >
          {t('auth.profile.privacy.policy')}
        </Link>
      </CardContent>
    </Card>
  );
}
