'use client';

import { Newspaper } from 'lucide-react';

import { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';

export default function NewsPage() {
  const { t } = useTranslation();

  return (
    <>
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

      <div className="flex flex-col gap-8 mt-8 sm:mt-12 mb-24">
        <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 mb-4 px-8 sm:px-4">
          <div className="flex items-center gap-3">
            <Newspaper className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              {t('landing.news.title')}
            </h1>
          </div>
          <h2 className="text-xl sm:text-2xl text-center text-gray-600 dark:text-gray-300">
            {t('landing.news.subtitle')}
          </h2>
        </div>

        <div className="max-w-4xl mx-auto space-y-8 px-4 sm:px-0">
          <NewsItem
            title={t('landing.news.items.launch.title')}
            date={t('landing.news.items.launch.date')}
          >
            <Text>{t('landing.news.items.launch.content.paragraph1')}</Text>

            <Text>{t('landing.news.items.launch.content.paragraph2')}</Text>

            <Text>{t('landing.news.items.launch.content.paragraph3')}</Text>
          </NewsItem>
        </div>
      </div>
    </>
  );
}

interface NewsItemProps {
  title: string;
  date: string;
  children: ReactNode;
}

function NewsItem({ title, date, children }: NewsItemProps) {
  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
            {title}
          </h2>
          <span className="text-sm text-gray-500 mt-1 md:mt-0">{date}</span>
        </div>
        <div>{children}</div>
      </CardContent>
    </Card>
  );
}
