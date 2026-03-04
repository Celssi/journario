import { format } from 'date-fns';

import Image from 'next/image';
import Link from 'next/link';

import { BlogPost } from '@/lib/blog';

interface BlogCardProps {
  post: BlogPost;
}

export function BlogCard({ post }: BlogCardProps) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm shadow-sm transition-all hover:shadow-md">
      <div className="relative h-48 w-full overflow-hidden">
        <Image
          src={post.imageUrl || '/background.jpg'}
          alt={post.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex-1">
          <Link href={`/blog/${post.slug}`} className="mt-3 block">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-earth-primary dark:group-hover:text-earth-primary-dark">
              {post.title}
            </h3>
          </Link>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{post.excerpt}</p>
        </div>
        <div className="mt-4 flex flex-col space-y-2">
          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 space-x-2">
            <span>{post.author}</span>
            <span>•</span>
            <span>{format(new Date(post.date), 'MMM d, yyyy')}</span>
            <span>•</span>
            <span>{post.readingTime}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag, index) => {
              const colorClasses = [
                'bg-earth-primary/40 dark:bg-earth-primary-dark/35 text-earth-primary dark:text-earth-primary-dark ring-1 ring-earth-primary/50 dark:ring-earth-primary-dark/45 font-semibold',
                'bg-earth-secondary/40 dark:bg-earth-secondary-dark/35 text-earth-secondary dark:text-earth-secondary-dark ring-1 ring-earth-secondary/50 dark:ring-earth-secondary-dark/45 font-semibold',
                'bg-earth-accent/40 dark:bg-earth-accent-dark/35 text-earth-accent-dark dark:text-earth-accent ring-1 ring-earth-accent/50 dark:ring-earth-accent-dark/45 font-semibold',
              ];
              const colorClass = colorClasses[index % colorClasses.length];

              return (
                <span
                  key={tag}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`}
                >
                  {tag}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}
