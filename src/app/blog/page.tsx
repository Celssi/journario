import type { Metadata } from 'next';

import { getAllPosts } from '@/lib/blog';

import { InfiniteScrollBlogPage } from './InfiniteScrollBlogPage';

export const metadata: Metadata = {
  title: 'Blog | Journario',
  description: 'Tips on journaling, productivity, and mindful living from the Journario team.',
};

export default async function BlogPage() {
  const posts = await getAllPosts();

  return <InfiniteScrollBlogPage initialPosts={posts} />;
}
