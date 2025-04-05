'use client';

import { useEffect, useState, useRef } from 'react';
import { Newspaper } from 'lucide-react';

import { BlogCard } from '@/components/blog/BlogCard';
import { useTranslation } from '@/hooks/useTranslation';
import { BlogPost } from '@/lib/blog';

interface InfiniteScrollBlogPageProps {
  initialPosts: BlogPost[];
}

export function InfiniteScrollBlogPage({ initialPosts }: InfiniteScrollBlogPageProps) {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts.slice(0, 9));
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialPosts.length > 9);
  const loaderRef = useRef<HTMLDivElement>(null);
  const postsPerPage = 9;

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !loading) {
          loadMorePosts();
        }
      },
      { threshold: 0.1 }
    );

    const currentLoaderRef = loaderRef.current;
    if (currentLoaderRef) {
      observer.observe(currentLoaderRef);
    }

    return () => {
      if (currentLoaderRef) {
        observer.unobserve(currentLoaderRef);
      }
    };
  }, [hasMore, loading]);

  const loadMorePosts = () => {
    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const startIndex = page * postsPerPage;
      const endIndex = startIndex + postsPerPage;
      const newPosts = initialPosts.slice(startIndex, endIndex);
      
      setPosts(prevPosts => [...prevPosts, ...newPosts]);
      setPage(prevPage => prevPage + 1);
      setHasMore(endIndex < initialPosts.length);
      setLoading(false);
    }, 500);
  };

  return (
    <>
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: 'url("/background.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/70 to-white/80 dark:from-black/80 dark:via-black/70 dark:to-black/80 backdrop-blur-sm" />
      </div>

      <div className="container mx-auto px-4 py-8 sm:py-12">
        <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 mb-4 px-8 sm:px-4">
          <div className="flex items-center gap-3">
            <Newspaper className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 dark:text-white bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              {t('app.landing.blog.title')}
            </h1>
          </div>
          <h2 className="text-xl sm:text-2xl text-center text-gray-600 dark:text-gray-300">
            {t('app.landing.blog.subtitle')}
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mt-8 sm:mt-12">
          {posts.map(post => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>

        {hasMore && (
          <div 
            ref={loaderRef} 
            className="flex justify-center py-8"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
            ) : (
              <div className="h-8"></div>
            )}
          </div>
        )}
      </div>
    </>
  );
} 