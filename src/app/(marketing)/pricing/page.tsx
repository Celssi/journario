'use client';

import { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Heading } from '@/components/ui/Heading';
import { auth } from '@/lib/firebase';
import { useTranslation } from '@/hooks/useTranslation';

export default function PricingPage() {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const handleUpgrade = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/stripe/create-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (error) {
      console.error('Error creating checkout session:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Background Image with Overlay */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: 'url("/background.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/70 to-white/80 dark:from-black/80 dark:via-black/70 dark:to-black/80 backdrop-blur-sm" />
      </div>

      {/* Content */}
      <div className="relative z-0 container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex flex-col items-center justify-center gap-4 mb-12">
          <div className="flex items-center gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-10 h-10 text-indigo-600 dark:text-indigo-400"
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
            <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              {t('pricing.title')}
            </h1>
          </div>
          <p className="text-2xl text-gray-600 dark:text-gray-300">
            {t('pricing.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Free Plan */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800 flex flex-col">
            <CardHeader className="pb-0">
              <CardTitle className="text-2xl">{t('pricing.free.title')}</CardTitle>
              <p className="text-gray-500 mt-2">{t('pricing.free.subtitle')}</p>
            </CardHeader>
            <CardContent className="pt-6 flex-grow">
              <div className="mb-6">
                <p className="text-4xl font-bold">{t('pricing.free.price')}</p>
                <p className="text-gray-500 text-sm">{t('pricing.free.period')}</p>
              </div>

              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.free.features.journalEntries')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.free.features.taskItems')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.free.features.moodTracking')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.free.features.tags')}</span>
                </li>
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

          {/* Premium Plan */}
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-2 border-pineGreen-dark relative overflow-hidden flex flex-col">
            <div className="absolute top-0 right-0 bg-pineGreen-dark text-white px-3 py-1 text-sm font-medium">
              {t('pricing.premium.badge')}
            </div>
            <CardHeader className="pb-0">
              <CardTitle className="text-2xl">{t('pricing.premium.title')}</CardTitle>
              <p className="text-gray-500 mt-2">{t('pricing.premium.subtitle')}</p>
            </CardHeader>
            <CardContent className="pt-6 flex-grow">
              <div className="mb-6">
                <p className="text-4xl font-bold">
                  {t('pricing.premium.price')}
                  <span className="text-base font-normal text-gray-500">/{t('pricing.premium.period')}</span>
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.premium.features.journalEntries')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.premium.features.taskItems')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.premium.features.moodAnalytics')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.premium.features.tags')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.premium.features.recurringTasks')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.premium.features.dataExport')}</span>
                </li>
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-green-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>{t('pricing.premium.features.support')}</span>
                </li>
              </ul>
            </CardContent>
            <CardFooter className="mt-auto">
              {user ? (
                <Button
                  className="w-full"
                  variant="primary"
                  onClick={handleUpgrade}
                  disabled={loading}
                >
                  {loading ? t('pricing.premium.cta.loading') : t('pricing.premium.cta.upgrade')}
                </Button>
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

        <div className="mt-16">
          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-gray-200 dark:border-gray-800">
            <CardHeader>
              <div className="flex items-center gap-3 mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-8 h-8 text-indigo-600 dark:text-indigo-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <Heading as="h2" size="xl">
                  {t('pricing.faq.title')}
                </Heading>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    {t('pricing.faq.upgrade.question')}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {t('pricing.faq.upgrade.answer')}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    {t('pricing.faq.cancel.question')}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {t('pricing.faq.cancel.answer')}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    {t('pricing.faq.downgrade.question')}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {t('pricing.faq.downgrade.answer')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
