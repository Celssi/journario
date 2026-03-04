'use client';

import { format } from 'date-fns';

import { ComponentPropsWithoutRef } from 'react';
import ReactMarkdown from 'react-markdown';

import Image from 'next/image';
import Link from 'next/link';

import { BlogSchema } from '@/components/blog/BlogSchema';
import { Breadcrumbs } from '@/components/blog/Breadcrumbs';
import { useTranslation } from '@/hooks/useTranslation';
import { BlogPost } from '@/lib/blog';

interface BlogPostClientProps {
  post: BlogPost;
}

export function BlogPostClient({ post }: BlogPostClientProps) {
  const { t } = useTranslation();

  return (
    <>
      <BlogSchema post={post} />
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

      <article className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs title={post.title} />
          <Link
            href="/blog"
            className="inline-flex items-center mb-6 px-4 py-2 rounded-lg bg-earth-primary dark:bg-earth-primary-dark text-white hover:bg-earth-primary/90 dark:hover:bg-earth-primary-dark/90 transition-colors shadow-sm hover:shadow-md"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            {t('app.landing.blog.backToBlog')}
          </Link>
        </div>

        <div className="mx-auto max-w-3xl rounded-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm shadow-xl">
          <header className="p-8">
            <div className="relative -mx-8 -mt-8 mb-8 h-[400px] w-[calc(100%+4rem)] overflow-hidden rounded-t-xl">
              <Image
                src={post.imageUrl || ''}
                alt={post.title}
                fill
                className="object-cover"
                priority
                fetchPriority="high"
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
            <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white">{post.title}</h1>
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-2">
                <span>{post.author}</span>
                <span>•</span>
                <time dateTime={post.date}>{format(new Date(post.date), 'MMMM d, yyyy')}</time>
              </div>
              <div className="flex items-center space-x-2 sm:before:content-['•'] sm:before:mx-2">
                <span>{post.readingTime}</span>
                <span>•</span>
                <span>{post.wordCount} words</span>
              </div>
            </div>
          </header>

          <div className="prose prose-lg max-w-none px-8 pb-8 dark:prose-invert prose-headings:text-gray-900 dark:prose-headings:text-white prose-p:text-gray-600 dark:prose-p:text-gray-300">
            <ReactMarkdown
              components={{
                // Headings
                h1: ({ children }) => (
                  <h1 className="text-3xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-xl font-bold mt-6 mb-3 text-gray-900 dark:text-white">
                    {children}
                  </h3>
                ),
                h4: ({ children }) => (
                  <h4 className="text-lg font-bold mt-4 mb-2 text-gray-900 dark:text-white">
                    {children}
                  </h4>
                ),

                // Paragraphs and text
                p: ({ children }) => (
                  <p className="mb-4 text-gray-600 dark:text-gray-300 leading-relaxed">
                    {children}
                  </p>
                ),
                strong: ({ children }) => (
                  <strong className="font-semibold text-gray-900 dark:text-white">
                    {children}
                  </strong>
                ),
                em: ({ children }) => (
                  <em className="italic text-gray-700 dark:text-gray-200">{children}</em>
                ),

                // Lists
                ul: ({ children }) => <ul className="list-disc pl-6 space-y-2 mb-4">{children}</ul>,
                ol: ({ children }) => (
                  <ol className="list-decimal pl-6 space-y-2 mb-4">{children}</ol>
                ),
                li: ({ children }) => (
                  <li className="text-gray-600 dark:text-gray-300">{children}</li>
                ),

                // Links
                a: ({ href, children }) => (
                  <a
                    href={href}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                    target={href?.startsWith('http') ? '_blank' : undefined}
                    rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    {children}
                  </a>
                ),

                // Blockquotes
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-gray-200 dark:border-gray-700 pl-4 my-4 italic text-gray-700 dark:text-gray-300">
                    {children}
                  </blockquote>
                ),

                // Code blocks
                code: ({ className, children, ...props }: ComponentPropsWithoutRef<'code'>) => {
                  const match = /language-(\w+)/.exec(className || '');
                  return match ? (
                    <code className="block bg-gray-100 dark:bg-gray-800 rounded-lg p-4 my-4 overflow-x-auto">
                      {children}
                    </code>
                  ) : (
                    <code
                      className="bg-gray-100 dark:bg-gray-800 rounded px-1 py-0.5 text-sm"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },

                // Images
                img: ({ src, alt }) => (
                  <div className="my-4">
                    <Image
                      src={src || ''}
                      alt={alt || ''}
                      width={800}
                      height={400}
                      className="rounded-lg shadow-md"
                    />
                  </div>
                ),

                // Horizontal rule
                hr: () => <hr className="my-8 border-gray-200 dark:border-gray-700" />,
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>

          {/* End-of-post CTA */}
          <div className="mx-8 mb-16 p-6 rounded-xl bg-earth-primary/10 dark:bg-earth-primary-dark/10 border border-earth-primary/20 dark:border-earth-primary-dark/20">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {t('app.landing.blog.ctaTitle')}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('app.landing.blog.ctaSubtitle')}
            </p>
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-earth-primary dark:bg-earth-primary-dark text-white font-medium hover:bg-earth-primary/90 dark:hover:bg-earth-primary-dark/90 transition-colors shadow-sm hover:shadow-md"
            >
              {t('app.landing.blog.ctaButton')}
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
