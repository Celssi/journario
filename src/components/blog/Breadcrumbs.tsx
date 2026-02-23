import { ChevronRight } from 'lucide-react';

import Link from 'next/link';

interface BreadcrumbsProps {
  title: string;
}

export function Breadcrumbs({ title }: BreadcrumbsProps) {
  return (
    <nav
      className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-4"
      aria-label="breadcrumb"
    >
      <Link href="/" className="hover:text-primary-500">
        Home
      </Link>
      <ChevronRight className="w-4 h-4" />
      <Link href="/blog" className="hover:text-primary-500">
        Blog
      </Link>
      <ChevronRight className="w-4 h-4" />
      <span className="truncate max-w-[200px]" aria-current="page">
        {title}
      </span>
    </nav>
  );
}
