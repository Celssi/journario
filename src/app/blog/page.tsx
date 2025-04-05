import { getAllPosts } from '@/lib/blog';

import { InfiniteScrollBlogPage } from './InfiniteScrollBlogPage';

export default async function BlogPage() {
  const posts = await getAllPosts();

  return <InfiniteScrollBlogPage initialPosts={posts} />;
}
