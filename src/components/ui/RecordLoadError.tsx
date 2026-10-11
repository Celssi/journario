import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';

type RecordLoadErrorProps = {
  message: string;
  href: string;
  actionLabel: string;
};

export function RecordLoadError({ message, href, actionLabel }: RecordLoadErrorProps) {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
      <Card>
        <CardContent className="p-6">
          <EmptyState>
            <p className="text-blue-600/70 dark:text-blue-400/70">{message}</p>
            <Link href={href}>
              <Button variant="text" className="mt-4">
                {actionLabel}
              </Button>
            </Link>
          </EmptyState>
        </CardContent>
      </Card>
    </div>
  );
}
