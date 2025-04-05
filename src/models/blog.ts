export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  content: string;
  imageUrl: string;
  tags: string[];
  wordCount: number;
  readingTime: string;
}
