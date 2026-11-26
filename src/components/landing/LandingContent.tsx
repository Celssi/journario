'use client';

import { User } from 'firebase/auth';
import { BarChart3, BookOpen, CheckCircle2, Moon, Smartphone, Tag } from 'lucide-react';

import { ReactNode } from 'react';

import Link from 'next/link';

import { LandingPrivacy } from '@/components/landing/LandingPrivacy';
import { ProductScreenshots } from '@/components/landing/ProductScreenshots';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';

function HeroActions({
  user,
  authLoading,
}: {
  user?: User | null | undefined;
  authLoading: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      {authLoading && (
        <div className="flex flex-col sm:flex-row gap-4 justify-center" aria-hidden="true">
          <span className="h-[52px] w-full rounded-lg bg-slate-200/70 animate-pulse sm:w-48 dark:bg-slate-800" />
          <span className="h-[52px] w-full rounded-lg bg-slate-200/50 animate-pulse sm:w-40 dark:bg-slate-800/70" />
        </div>
      )}
      {!authLoading && !user && (
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/register">
            <Button variant="primary" className="text-lg px-8 py-3 w-full sm:w-auto">
              {t('landing.hero.cta.getStarted')}
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" className="text-lg px-8 py-3 w-full sm:w-auto">
              {t('landing.hero.cta.signIn')}
            </Button>
          </Link>
        </div>
      )}
      {!authLoading && user && (
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/app">
            <Button variant="primary" className="text-lg px-8 py-3 w-full sm:w-auto">
              {t('landing.hero.cta.openApp')}
            </Button>
          </Link>
          <Link href="/profile">
            <Button variant="outline" className="text-lg px-8 py-3 w-full sm:w-auto">
              {t('landing.hero.cta.profile')}
            </Button>
          </Link>
        </div>
      )}
    </>
  );
}

export function LandingContent({
  user,
  authLoading = false,
}: {
  user?: User | null | undefined;
  authLoading?: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-24 md:py-36 lg:py-44">
        {/* Subtle gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-transparent to-sky-500/5 dark:from-blue-400/5 dark:to-sky-400/5" />

        <div className="container mx-auto px-4 relative z-10 max-w-4xl">
          <div className="text-center">
            <BrandMark
              size={112}
              priority
              className="mx-auto mb-8 rounded-[26%] shadow-xl shadow-amber-900/10 ring-amber-900/10 dark:shadow-black/40"
            />
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600/10 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400 text-sm font-medium mb-8">
              <BookOpen className="w-4 h-4" />
              {t('landing.hero.badge')}
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white leading-tight mb-6 tracking-tight">
              {t('landing.hero.title')}
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              {t('landing.hero.subtitle')}
            </p>

            <HeroActions user={user} authLoading={authLoading} />
          </div>
        </div>
      </section>

      <ProductScreenshots />

      {/* Features Section */}
      <section className="py-20 md:py-28 bg-slate-50/50 dark:bg-slate-800/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {t('landing.features.title')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<BookOpen className="w-6 h-6" />}
              title={t('landing.features.items.journal.title')}
              description={t('landing.features.items.journal.description')}
            />
            <FeatureCard
              icon={<CheckCircle2 className="w-6 h-6" />}
              title={t('landing.features.items.tasks.title')}
              description={t('landing.features.items.tasks.description')}
            />
            <FeatureCard
              icon={<Tag className="w-6 h-6" />}
              title={t('landing.features.items.tags.title')}
              description={t('landing.features.items.tags.description')}
            />
            <FeatureCard
              icon={<BarChart3 className="w-6 h-6" />}
              title={t('landing.features.items.analytics.title')}
              description={t('landing.features.items.analytics.description')}
            />
            <FeatureCard
              icon={<Smartphone className="w-6 h-6" />}
              title={t('landing.features.items.responsive.title')}
              description={t('landing.features.items.responsive.description')}
            />
            <FeatureCard
              icon={<Moon className="w-6 h-6" />}
              title={t('landing.features.items.darkMode.title')}
              description={t('landing.features.items.darkMode.description')}
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {t('landing.howItWorks.title')}
            </h2>
          </div>

          <div className="space-y-12 md:space-y-0 md:grid md:grid-cols-3 md:gap-12">
            <StepCard
              number={1}
              title={t('landing.howItWorks.steps.step1.title')}
              description={t('landing.howItWorks.steps.step1.description')}
            />
            <StepCard
              number={2}
              title={t('landing.howItWorks.steps.step2.title')}
              description={t('landing.howItWorks.steps.step2.description')}
            />
            <StepCard
              number={3}
              title={t('landing.howItWorks.steps.step3.title')}
              description={t('landing.howItWorks.steps.step3.description')}
            />
          </div>
        </div>
      </section>

      <LandingPrivacy />

      {/* Testimonials */}
      <section className="py-20 md:py-28 bg-slate-50/50 dark:bg-slate-800/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {t('landing.testimonials.title')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

      {/* CTA */}
      <section className="py-20 md:py-28 bg-blue-600 dark:bg-blue-500/20">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white dark:text-white">
            {t('landing.cta.title')}
          </h2>
          <p className="text-lg mb-10 text-white/80 dark:text-gray-300 max-w-2xl mx-auto">
            {t('landing.cta.subtitle')}
          </p>
          <Link href={user ? '/app' : '/register'}>
            <Button className="text-lg px-10 py-3 bg-white text-blue-600 hover:bg-gray-100 dark:bg-white dark:text-blue-600 dark:hover:bg-gray-100 font-semibold">
              {user ? t('landing.cta.openApp') : t('landing.cta.button')}
            </Button>
          </Link>
          <p className="mt-6 text-sm text-white/60 dark:text-gray-400">{t('landing.cta.note')}</p>
        </div>
      </section>
    </div>
  );
}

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
    <div className="rounded-xl border border-gray-200 dark:border-gray-700/50 bg-white dark:bg-gray-900 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="w-10 h-10 rounded-lg bg-blue-600/10 dark:bg-blue-400/15 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 rounded-full bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center text-xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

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
    <div className="rounded-xl border border-gray-200 dark:border-gray-700/50 bg-white dark:bg-gray-900 p-6">
      <div className="text-blue-600/30 dark:text-blue-400/30 mb-3">
        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" />
        </svg>
      </div>
      <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-4">{quote}</p>
      <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
        <p className="font-semibold text-gray-900 dark:text-white text-sm">{author}</p>
        <p className="text-gray-500 dark:text-gray-400 text-xs">{title}</p>
      </div>
    </div>
  );
}
