import { format } from 'date-fns';

import { ComponentPropsWithoutRef } from 'react';
import ReactMarkdown from 'react-markdown';

import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getPostBySlug } from '@/lib/blog';

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const post = await getPostBySlug(slug);

    return {
      title: `${post.title} | Journario Blog`,
      description: post.description,
      openGraph: {
        title: post.title,
        description: post.description,
        type: 'article',
        publishedTime: post.date,
        authors: [post.author],
        images: [
          {
            url: post.image,
            width: 1200,
            height: 630,
            alt: post.title,
          },
        ],
      },
    };
  } catch {
    return {
      title: 'Post Not Found | Journario Blog',
      description: 'The requested blog post could not be found.',
    };
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  try {
    const { slug } = await params;
    const post = await getPostBySlug(slug);

    return (
      <>
        <div
          className="fixed inset-0 -z-10"
          style={{
            backgroundImage: 'url("/background.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(2px)',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/70 to-white/80 dark:from-black/80 dark:via-black/70 dark:to-black/80 backdrop-blur-sm" />
        </div>

        <article className="container mx-auto px-4 py-8">
          <Link
            href="/blog"
            className="inline-flex items-center mb-6 px-4 py-2 rounded-lg bg-blueGray-light dark:bg-blueGray-dark text-gray-800 dark:text-white hover:bg-skyBlue-light dark:hover:bg-skyBlue-dark transition-colors shadow-sm hover:shadow-md"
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
            Back to Blog
          </Link>

          <div className="mx-auto max-w-3xl rounded-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm shadow-xl">
            <header className="p-8">
              <div className="relative -mx-8 -mt-8 mb-8 h-[400px] w-[calc(100%+4rem)] overflow-hidden rounded-t-xl">
                <Image src={post.image} alt={post.title} fill className="object-cover" priority />
              </div>
              <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white">
                {post.title}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                <span>{post.author}</span>
                <span>•</span>
                <time dateTime={post.date}>{format(new Date(post.date), 'MMMM d, yyyy')}</time>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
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
                  ul: ({ children }) => (
                    <ul className="list-disc pl-6 space-y-2 mb-4">{children}</ul>
                  ),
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
          </div>
        </article>
      </>
    );
  } catch {
    notFound();
  }
}
