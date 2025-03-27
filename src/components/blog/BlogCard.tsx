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
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-primary-500">
              {post.title}
            </h3>
          </Link>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{post.excerpt}</p>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500 dark:text-gray-400">{post.author}</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {format(new Date(post.date), 'MMMM d, yyyy')}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag, index) => {
              const colorClasses = [
                'bg-blueGray-light dark:bg-blueGray-dark text-gray-700 dark:text-gray-200',
                'bg-skyBlue-light dark:bg-skyBlue-dark text-gray-700 dark:text-gray-200',
                'bg-mintGreen-light dark:bg-mintGreen-dark text-gray-700 dark:text-gray-200',
                'bg-creamYellow-light dark:bg-creamYellow-dark text-gray-700 dark:text-gray-200',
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
