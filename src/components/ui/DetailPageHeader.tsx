import { ArrowLeft, Edit2 } from 'lucide-react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export interface DetailPageHeaderProps {
  backHref: string;
  backLabel: string;
  title?: string;
  className?: string;
  editHref?: string;
  editLabel?: string;
}

export function DetailPageHeader({
  backHref,
  backLabel,
  title,
  className,
  editHref,
  editLabel,
}: DetailPageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex items-center justify-between">
        <Link href={backHref}>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {backLabel}
          </Button>
        </Link>

        {editHref && editLabel && (
          <Link href={editHref}>
            <Button variant="outline">
              <Edit2 className="mr-2 h-4 w-4" />
              {editLabel}
            </Button>
          </Link>
        )}
      </div>

      {title ? (
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
      ) : null}
    </div>
  );
}
