import { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/Card';

interface MiniCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
}

export function MiniCard({ title, value, icon }: MiniCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="relative">
        <div className="absolute top-4 right-4 p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
          {icon}
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">{title}</p>
        <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
