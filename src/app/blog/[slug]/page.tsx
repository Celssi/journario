import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getAllPosts, getPostBySlug } from '@/lib/blog';

import { BlogPostClient } from './BlogPostClient';

export const dynamic = 'force-static';

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map(post => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const post = await getPostBySlug(slug);

    return {
      title: `${post.title} | Journario Blog`,
      description: `${post.excerpt} • ${post.readingTime} • ${post.wordCount} words`,
      openGraph: {
        title: post.title,
        description: `${post.excerpt} • ${post.readingTime} • ${post.wordCount} words`,
        type: 'article',
        publishedTime: post.date,
        authors: [post.author],
        images: post.imageUrl
          ? [
              {
                url: post.imageUrl,
                width: 1200,
                height: 630,
                alt: post.title,
              },
            ]
          : [],
      },
    };
  } catch {
    return {
      title: 'Post Not Found | Journario Blog',
      description: 'The requested blog post could not be found.',
    };
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);

  if (!post) {
    notFound();
  }

  return <BlogPostClient post={post} />;
}
