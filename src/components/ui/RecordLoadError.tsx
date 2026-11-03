import Link from 'next/link';

import { AppPage } from '@/components/layout/AppPage';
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
    <AppPage narrow>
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
    </AppPage>
  );
}
