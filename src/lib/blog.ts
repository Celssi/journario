import fs from 'fs';
import matter from 'gray-matter';
import path from 'path';

import { BlogPost } from '@/models/blog';

export type { BlogPost };

// Calculate the word count from content
function calculateWordCount(content: string): number {
  return content.trim().split(/\s+/).length;
}

// Calculate reading time based on average reading speed of 200 words per minute
function calculateReadingTime(wordCount: number): string {
  const minutes = Math.ceil(wordCount / 250);
  return `${minutes} min read`;
}

export async function getAllPosts(): Promise<BlogPost[]> {
  const postsDirectory = path.join(process.cwd(), 'src/content/blog');
  const filenames = fs.readdirSync(postsDirectory);

  const posts = filenames.flatMap(filename => {
    if (!filename.endsWith('.md')) {
      return [];
    }

    const filePath = path.join(postsDirectory, filename);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);

    const wordCount = calculateWordCount(content);
    const readingTime = calculateReadingTime(wordCount);

    return [
      {
        slug: filename.replace(/\.md$/, ''),
        title: data.title,
        excerpt: data.description,
        date: data.date,
        author: data.author,
        content: content,
        imageUrl: data.image,
        tags: data.tags || [],
        wordCount,
        readingTime,
      },
    ];
  });

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPostBySlug(slug: string): Promise<BlogPost> {
  const posts = await getAllPosts();
  const post = posts.find(post => post.slug === slug);

  if (!post) {
    throw new Error('Post not found');
  }

  return post;
}
