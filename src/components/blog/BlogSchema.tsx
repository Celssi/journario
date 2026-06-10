import Script from 'next/script';

import { BlogPost } from '@/lib/blog';

interface BlogSchemaProps {
  post: BlogPost;
}

export function BlogSchema({ post }: BlogSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.imageUrl,
    author: {
      '@type': 'Person',
      name: post.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Journario',
      logo: {
        '@type': 'ImageObject',
        url: 'https://journario.com/logo.png',
      },
    },
    datePublished: post.date,
    dateModified: post.date,
    wordCount: post.wordCount,
    timeRequired: post.readingTime,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://journario.com/blog/${post.slug}`,
    },
  };

  return (
    <Script id={`blog-schema-${post.slug}`} type="application/ld+json">
      {JSON.stringify(schema)}
    </Script>
  );
}
