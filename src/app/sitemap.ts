import { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/blog';

type ChangeFrequency = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Get all blog posts
  const posts = await getAllPosts();
  
  // Generate blog post entries
  const blogEntries = posts.map(post => ({
    url: `https://journario.com/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as ChangeFrequency,
    priority: 0.7,
  }));

  // Static routes
  const routes = [
    {
      url: 'https://journario.com',
      lastModified: new Date(),
      changeFrequency: 'daily' as ChangeFrequency,
      priority: 1.0,
    },
    {
      url: 'https://journario.com/blog',
      lastModified: new Date(),
      changeFrequency: 'weekly' as ChangeFrequency,
      priority: 0.8,
    },
    {
      url: 'https://journario.com/pricing',
      lastModified: new Date(),
      changeFrequency: 'weekly' as ChangeFrequency,
      priority: 0.8,
    },
    {
      url: 'https://journario.com/changelog',
      lastModified: new Date(),
      changeFrequency: 'weekly' as ChangeFrequency,
      priority: 0.6,
    },
    {
      url: 'https://journario.com/privacy-policy',
      lastModified: new Date('2025-03-25'),
      changeFrequency: 'monthly' as ChangeFrequency,
      priority: 0.5,
    },
    {
      url: 'https://journario.com/terms-of-service',
      lastModified: new Date('2025-03-25'),
      changeFrequency: 'monthly' as ChangeFrequency,
      priority: 0.5,
    },
    {
      url: 'https://journario.com/cookie-policy',
      lastModified: new Date('2025-03-25'),
      changeFrequency: 'monthly' as ChangeFrequency,
      priority: 0.5,
    },
  ];

  // Combine static routes with dynamic blog entries
  return [...routes, ...blogEntries];
} 