import fs from 'fs';
import matter from 'gray-matter';
import path from 'path';

import { BlogPost } from '@/models/blog';

export type { BlogPost };

export async function getAllPosts(): Promise<BlogPost[]> {
  const postsDirectory = path.join(process.cwd(), 'src/content/blog');
  const filenames = fs.readdirSync(postsDirectory);

  return filenames
    .filter(filename => filename.endsWith('.md'))
    .map(filename => {
      const filePath = path.join(postsDirectory, filename);
      const fileContents = fs.readFileSync(filePath, 'utf8');
      const { data, content } = matter(fileContents);

      return {
        slug: filename.replace(/\.md$/, ''),
        title: data.title,
        excerpt: data.description,
        date: data.date,
        author: data.author,
        content: content,
        imageUrl: data.image,
        tags: data.tags || [],
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPostBySlug(slug: string): Promise<BlogPost> {
  const posts = await getAllPosts();
  const post = posts.find(post => post.slug === slug);

  if (!post) {
    throw new Error('Post not found');
  }

  return post;
}
