import { getAllPosts } from '@/lib/blog';

import { BlogPageClient } from './BlogPageClient';

export default async function BlogPage() {
  const posts = await getAllPosts();

  return <BlogPageClient posts={posts} />;
}
