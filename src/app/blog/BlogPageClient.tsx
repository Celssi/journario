'use client';

import { Newspaper } from 'lucide-react';

import { BlogCard } from '@/components/blog/BlogCard';
import { useTranslation } from '@/hooks/useTranslation';
import { BlogPost } from '@/lib/blog';

interface BlogPageClientProps {
  posts: BlogPost[];
}

export function BlogPageClient({ posts }: BlogPageClientProps) {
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

      <div className="container mx-auto px-4 py-8 sm:py-12">
        <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 mb-4 px-8 sm:px-4">
          <div className="flex items-center gap-3">
            <Newspaper className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              {t('landing.blog.title')}
            </h1>
          </div>
          <h2 className="text-xl sm:text-2xl text-center text-gray-600 dark:text-gray-300">
            {t('landing.blog.subtitle')}
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mt-8 sm:mt-12">
          {posts.map(post => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </>
  );
}
