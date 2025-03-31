'use client';

import { User } from 'firebase/auth';

import { ReactNode } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Heading } from '@/components/ui/Heading';
import { useTranslation } from '@/hooks/useTranslation';

export function LandingContent({ user }: { user?: User | null | undefined }) {
  const { t } = useTranslation();

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32">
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

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex-1 text-center">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6">
                {t('landing.hero.title')}
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-100 mb-6 sm:mb-8 max-w-xl mx-auto">
                {t('landing.hero.subtitle')}
              </p>
              {!user && (
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/register">
                    <Button variant="primary" className="text-lg px-8 py-3 w-full sm:w-auto">
                      {t('landing.hero.cta.getStarted')}
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button
                      variant="outline"
                      className="text-lg px-8 py-3 w-full sm:w-auto bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600"
                    >
                      {t('landing.hero.cta.signIn')}
                    </Button>
                  </Link>
                </div>
              )}
              {user && (
                <div className="flex justify-center">
                  <Link href="/profile">
                    <Button variant="primary" className="text-lg px-8 py-3">
                      {t('landing.hero.cta.manageSubscription')}
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white dark:from-gray-950 to-transparent"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-white via-gray-50 to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <Heading as="h2" size="3xl" className="text-center mb-16 text-gray-900 dark:text-white">
            {t('landing.features.title')}
          </Heading>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              }
              title={t('landing.features.items.journal.title')}
              description={t('landing.features.items.journal.description')}
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              }
              title={t('landing.features.items.tasks.title')}
              description={t('landing.features.items.tasks.description')}
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
              }
              title={t('landing.features.items.tags.title')}
              description={t('landing.features.items.tags.description')}
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              }
              title={t('landing.features.items.analytics.title')}
              description={t('landing.features.items.analytics.description')}
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                  />
                </svg>
              }
              title={t('landing.features.items.responsive.title')}
              description={t('landing.features.items.responsive.description')}
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              }
              title={t('landing.features.items.darkMode.title')}
              description={t('landing.features.items.darkMode.description')}
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-b from-gray-100 to-white dark:from-gray-900 dark:to-gray-950 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(114,116,89,0.08),transparent_50%)] dark:bg-[radial-gradient(circle_at_30%_50%,rgba(64,144,128,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 -left-20 w-72 h-72 bg-gradient-to-br from-reddishBrown-light/20 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 -right-20 w-72 h-72 bg-gradient-to-br from-oceanBlue-light/20 to-transparent rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <Heading as="h2" size="3xl" className="text-center mb-16 text-gray-900 dark:text-white">
            {t('landing.howItWorks.title')}
          </Heading>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center group relative">
              <div className="relative">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blueGray-light to-blueGray-dark flex items-center justify-center text-white text-5xl font-bold mb-8 shadow-lg shadow-blueGray-dark/30 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <div className="absolute inset-0 rounded-3xl bg-white/20 backdrop-blur-sm"></div>
                  <span className="relative transform transition-transform duration-500 group-hover:-rotate-3">
                    1
                  </span>
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                {t('landing.howItWorks.steps.step1.title')}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {t('landing.howItWorks.steps.step1.description')}
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center group relative">
              <div className="relative">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blueGray-light to-blueGray-dark flex items-center justify-center text-white text-5xl font-bold mb-8 shadow-lg shadow-blueGray-dark/30 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <div className="absolute inset-0 rounded-3xl bg-white/20 backdrop-blur-sm"></div>
                  <span className="relative transform transition-transform duration-500 group-hover:-rotate-3">
                    2
                  </span>
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                {t('landing.howItWorks.steps.step2.title')}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {t('landing.howItWorks.steps.step2.description')}
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center group relative">
              <div className="relative">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blueGray-light to-blueGray-dark flex items-center justify-center text-white text-5xl font-bold mb-8 shadow-lg shadow-blueGray-dark/30 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <div className="absolute inset-0 rounded-3xl bg-white/20 backdrop-blur-sm"></div>
                  <span className="relative transform transition-transform duration-500 group-hover:-rotate-3">
                    3
                  </span>
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                {t('landing.howItWorks.steps.step3.title')}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {t('landing.howItWorks.steps.step3.description')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(114,116,89,0.08),transparent_50%)] dark:bg-[radial-gradient(circle_at_70%_50%,rgba(64,144,128,0.1),transparent_50%)]"></div>
        <div className="container mx-auto px-4 relative z-10">
          <Heading as="h2" size="3xl" className="text-center mb-16 text-gray-900 dark:text-white">
            {t('landing.testimonials.title')}
          </Heading>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <TestimonialCard
              quote={t('landing.testimonials.items.user1.quote')}
              author={t('landing.testimonials.items.user1.author')}
              title={t('landing.testimonials.items.user1.title')}
            />

            <TestimonialCard
              quote={t('landing.testimonials.items.user2.quote')}
              author={t('landing.testimonials.items.user2.author')}
              title={t('landing.testimonials.items.user2.title')}
            />

            <TestimonialCard
              quote={t('landing.testimonials.items.user3.quote')}
              author={t('landing.testimonials.items.user3.author')}
              title={t('landing.testimonials.items.user3.title')}
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {t('landing.pricing.title')}
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              {t('landing.pricing.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {t('landing.pricing.plans.free.name')}
              </h3>
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-4">€0</div>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {t('landing.pricing.free.subtitle')}
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-600 dark:text-gray-300">
                  <svg
                    className="w-5 h-5 text-green-500 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {t('landing.pricing.free.features.journalEntries')}
                </li>
                <li className="flex items-center text-gray-600 dark:text-gray-300">
                  <svg
                    className="w-5 h-5 text-green-500 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {t('landing.pricing.free.features.taskItems')}
                </li>
                <li className="flex items-center text-gray-600 dark:text-gray-300">
                  <svg
                    className="w-5 h-5 text-green-500 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {t('landing.pricing.free.features.tags')}
                </li>
              </ul>
              <div className="mt-8">
                <Link href={user ? '/profile' : '/register'}>
                  <Button className="w-full">
                    {user
                      ? t('landing.pricing.free.cta.manageSubscription')
                      : t('landing.pricing.free.cta.getStarted')}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Pro Plan */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border-2 border-pineGreen-dark relative">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {t('landing.pricing.premium.title')}
              </h3>
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-1">
                {t('landing.pricing.premium.price')}
                <span className="text-base font-normal text-gray-500">
                  /{t('landing.pricing.premium.period')}
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {t('landing.pricing.premium.subtitle')}
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-600 dark:text-gray-300">
                  <svg
                    className="w-5 h-5 text-green-500 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>
                    <strong>{t('landing.pricing.unlimited')}</strong>{' '}
                    {t('landing.pricing.premium.features.journalEntries')}
                  </span>
                </li>
                <li className="flex items-center text-gray-600 dark:text-gray-300">
                  <svg
                    className="w-5 h-5 text-green-500 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>
                    <strong>{t('landing.pricing.unlimited')}</strong>{' '}
                    {t('landing.pricing.premium.features.taskItems')}
                  </span>
                </li>
                <li className="flex items-center text-gray-600 dark:text-gray-300">
                  <svg
                    className="w-5 h-5 text-green-500 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>
                    <strong>{t('landing.pricing.unlimited')}</strong>{' '}
                    {t('landing.pricing.premium.features.tags')}
                  </span>
                </li>
              </ul>
              <Link href={user ? '/profile' : '/register'}>
                <Button variant="primary" className="w-full">
                  {user
                    ? t('landing.pricing.premium.cta.manageSubscription')
                    : t('landing.pricing.premium.cta.getStarted')}
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-20">
            <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
              {t('landing.pricing.faq.title')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                  {t('landing.pricing.faq.upgrade.question')}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {t('landing.pricing.faq.upgrade.answer')}
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                  {t('landing.pricing.faq.cancel.question')}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {t('landing.pricing.faq.cancel.answer')}
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                  {t('landing.pricing.faq.downgrade.question')}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {t('landing.pricing.faq.downgrade.answer')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-oceanBlue-dark to-oceanBlue-darker relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1),transparent_50%)]"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white">
            {t('landing.cta.title')}
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-600 dark:text-gray-200">
            {t('landing.cta.subtitle')}
          </p>
          <Link href={user ? '/profile' : '/register'}>
            <Button
              variant="primary"
              className="text-lg px-12 py-4 rounded-xl transform transition-transform hover:scale-105 duration-300"
            >
              {user ? t('landing.cta.manageSubscription') : t('landing.cta.button')}
            </Button>
          </Link>
          <p className="mt-6 text-sm text-gray-500 dark:text-gray-300">{t('landing.cta.note')}</p>
        </div>
      </section>
    </div>
  );
}

// Create a client component for the feature card
function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">{title}</h3>
      <p className="text-gray-600 dark:text-gray-300">{description}</p>
    </div>
  );
}

// Create a client component for the testimonial card
function TestimonialCard({
  quote,
  author,
  title,
}: {
  quote: string;
  author: string;
  title: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
      <div className="mb-4">
        <svg
          className="h-8 w-8 text-gray-400"
          fill="currentColor"
          viewBox="0 0 32 32"
          aria-hidden="true"
        >
          <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" />
        </svg>
      </div>
      <p className="text-gray-600 dark:text-gray-300 mb-4">{quote}</p>
      <div>
        <p className="font-semibold text-gray-900 dark:text-white">{author}</p>
        <p className="text-sm text-gray-500">{title}</p>
      </div>
    </div>
  );
}
