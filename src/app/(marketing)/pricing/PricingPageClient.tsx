'use client';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import PatreonButton from '@/components/PatreonButton';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Heading } from '@/components/ui/Heading';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';

function CheckItem({ children }: { children: string }) {
  return (
    <li className="flex items-center text-gray-800 dark:text-gray-300">
      <svg
        className="mr-2 h-5 w-5 text-green-600 dark:text-green-500"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
      {children}
    </li>
  );
}

export function PricingPageClient() {
  const [user] = useAuthState(auth);
  const { t } = useTranslation();

  return (
    <div className="relative min-h-screen">
      <div className="relative z-0 container mx-auto max-w-5xl px-4 py-12">
        <div className="mb-12 flex flex-col items-center justify-center gap-4">
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
              className="h-9 w-9 shrink-0 text-blue-600 sm:h-11 sm:w-11 dark:text-blue-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h1 className="text-center text-4xl leading-tight font-bold sm:leading-none text-blue-600 sm:text-5xl dark:text-blue-400">
              {t('pricing.title')}
            </h1>
          </div>
          <p className="max-w-3xl text-center text-lg text-gray-800 sm:text-2xl dark:text-gray-300">
            {t('pricing.subtitle')}
          </p>
        </div>

        <div className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          <Card className="flex flex-col border-gray-200 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/80">
            <CardHeader className="pb-0">
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                {t('pricing.free.title')}
              </CardTitle>
              <p className="mt-2 text-gray-700 dark:text-gray-300">{t('pricing.free.subtitle')}</p>
            </CardHeader>
            <CardContent className="flex-grow pt-6">
              <div className="mb-6">
                <p className="text-4xl font-bold text-gray-900 dark:text-white">
                  {t('pricing.free.price')}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {t('pricing.free.period')}
                </p>
              </div>
              <ul className="mb-8 space-y-3">
                <CheckItem>{t('pricing.plans.free.features.journalEntries')}</CheckItem>
                <CheckItem>{t('pricing.plans.free.features.taskItems')}</CheckItem>
                <CheckItem>{t('pricing.plans.free.features.tags')}</CheckItem>
              </ul>
            </CardContent>
            <CardFooter className="mt-auto">
              {user ? (
                <Button className="w-full" variant="outline">
                  {t('pricing.free.cta.currentPlan')}
                </Button>
              ) : (
                <Link href="/register" className="w-full">
                  <Button className="w-full" variant="outline">
                    {t('pricing.free.cta.getStarted')}
                  </Button>
                </Link>
              )}
            </CardFooter>
          </Card>

          <Card className="relative flex flex-col overflow-hidden border-2 border-pineGreen-dark bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
            <div className="absolute right-0 top-0 bg-pineGreen-dark px-3 py-1 text-sm font-medium text-white">
              {t('pricing.premium.badge')}
            </div>
            <CardHeader className="pb-0">
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                {t('pricing.premium.title')}
              </CardTitle>
              <p className="mt-2 text-gray-700 dark:text-gray-300">
                {t('pricing.premium.subtitle')}
              </p>
            </CardHeader>
            <CardContent className="flex-grow pt-6">
              <div className="mb-6">
                <p className="text-4xl font-bold text-gray-900 dark:text-white">
                  {t('pricing.premium.price')}
                  <span className="text-base font-normal text-gray-700 dark:text-gray-300">
                    /{t('pricing.premium.period')}
                  </span>
                </p>
              </div>
              <ul className="mb-8 space-y-3">
                <CheckItem>{t('pricing.plans.premium.features.journalEntries')}</CheckItem>
                <CheckItem>{t('pricing.plans.premium.features.taskItems')}</CheckItem>
                <CheckItem>{t('pricing.plans.premium.features.tags')}</CheckItem>
              </ul>
            </CardContent>
            <CardFooter className="mt-auto">
              {user ? (
                <PatreonButton className="w-full" />
              ) : (
                <Link href="/register" className="w-full">
                  <Button className="w-full" variant="primary">
                    {t('pricing.premium.cta.getStarted')}
                  </Button>
                </Link>
              )}
            </CardFooter>
          </Card>
        </div>

        <Card className="mb-8 border-gray-200 bg-white/80 dark:border-gray-800 dark:bg-gray-900/80">
          <CardHeader>
            <Heading as="h2" size="xl" className="text-gray-900 dark:text-white">
              {t('pricing.howItWorks.title')}
            </Heading>
            <p className="text-gray-700 dark:text-gray-400">{t('pricing.howItWorks.intro')}</p>
          </CardHeader>
          <CardContent>
            <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {(['step1', 'step2', 'step3'] as const).map((step, index) => (
                <li key={step}>
                  <p className="mb-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
                    {index + 1}. {t(`pricing.howItWorks.steps.${step}.title`)}
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-400">
                    {t(`pricing.howItWorks.steps.${step}.description`)}
                  </p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card className="mb-8 border-gray-200 bg-white/80 dark:border-gray-800 dark:bg-gray-900/80">
          <CardHeader>
            <Heading as="h2" size="xl" className="text-gray-900 dark:text-white">
              {t('pricing.bundle.title')}
            </Heading>
          </CardHeader>
          <CardContent className="space-y-3 text-gray-700 dark:text-gray-400">
            <p>{t('pricing.bundle.journario')}</p>
            <p>{t('pricing.bundle.wryterio')}</p>
            <p>{t('pricing.bundle.stories')}</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">
              {t('pricing.bundle.note')}
            </p>
          </CardContent>
        </Card>

        <Card className="mb-8 border-amber-200 bg-amber-50/80 dark:border-amber-900/50 dark:bg-amber-950/30">
          <CardHeader>
            <Heading as="h2" size="xl" className="text-gray-900 dark:text-white">
              {t('pricing.limits.title')}
            </Heading>
            <p className="text-gray-700 dark:text-gray-300">{t('pricing.limits.intro')}</p>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-gray-800 dark:text-gray-300">
              <li>{t('pricing.limits.keep')}</li>
              <li>{t('pricing.limits.block')}</li>
              <li>{t('pricing.limits.upgrade')}</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/80">
          <CardHeader>
            <Heading as="h2" size="xl" className="text-gray-900 dark:text-white">
              {t('pricing.faq.title')}
            </Heading>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-2">
              {(['upgrade', 'cancel', 'downgrade', 'limitReached', 'bundle'] as const).map(key => (
                <div key={key}>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                    {t(`pricing.faq.${key}.question`)}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-400">
                    {t(`pricing.faq.${key}.answer`)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
