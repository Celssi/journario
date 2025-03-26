import { Newspaper } from 'lucide-react';

import { Metadata } from 'next';

import { BlogCard } from '@/components/blog/BlogCard';
import { getAllPosts } from '@/lib/blog';

export const metadata: Metadata = {
  title: 'Blog | Journario',
  description: 'Read our latest articles about journaling, personal growth, and mental well-being.',
  openGraph: {
    title: 'Blog | Journario',
    description:
      'Read our latest articles about journaling, personal growth, and mental well-being.',
    type: 'website',
  },
};

export default async function BlogPage() {
  const posts = await getAllPosts();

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

      <div className="container mx-auto px-4 py-8">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <div className="flex flex-col items-center justify-center gap-4 mb-8">
            <div className="flex items-center gap-3">
              <Newspaper className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                Blog
              </h1>
            </div>
            <h2 className="text-2xl text-gray-600 dark:text-gray-300">
              Discover insights, tips, and stories about journaling and personal growth.
            </h2>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map(post => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </>
  );
}
