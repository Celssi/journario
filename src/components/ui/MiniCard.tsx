import { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/Card';

interface MiniCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
}

export function MiniCard({ title, value, icon }: MiniCardProps) {
  return (
    <Card className="bg-earth-surface dark:bg-earth-surface-dark border border-earth-primary/20 dark:border-earth-primary-dark/20 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl backdrop-blur-sm">
      <CardContent className="relative">
        <div className="absolute top-4 right-4 p-2 rounded-full bg-earth-primary/20 dark:bg-earth-primary-dark/20 text-earth-primary dark:text-earth-primary-dark ring-1 ring-earth-primary/40 dark:ring-earth-primary-dark/30">
          {icon}
        </div>
        <p className="text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-3">
          {title}
        </p>
        <p className="text-2xl font-bold text-earth-primary dark:text-earth-primary-dark">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
