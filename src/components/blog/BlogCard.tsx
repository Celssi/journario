import { format } from 'date-fns';

import Image from 'next/image';
import Link from 'next/link';

import { BlogPost } from '@/lib/blog';

interface BlogCardProps {
  post: BlogPost;
}

export function BlogCard({ post }: BlogCardProps) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm shadow-sm transition-shadow hover:shadow-md">
      <div className="relative h-48 w-full overflow-hidden">
        <Image
          src={post.imageUrl || '/background.jpg'}
          alt={post.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex-1">
          <Link href={`/blog/${post.slug}`} className="mt-3 block">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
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
                'bg-blue-600/40 dark:bg-blue-400/35 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/50 dark:ring-blue-400/45 font-semibold',
                'bg-violet-600/40 dark:bg-violet-400/35 text-violet-600 dark:text-violet-400 ring-1 ring-violet-500/50 dark:ring-violet-400/45 font-semibold',
                'bg-amber-500/40 dark:bg-amber-400/35 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/50 dark:ring-amber-400/45 font-semibold',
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
