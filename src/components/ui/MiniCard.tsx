import { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/Card';

interface MiniCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  color: 'rose' | 'teal' | 'amber' | 'violet';
}

export function MiniCard({ title, value, icon, color }: MiniCardProps) {
  const colorClasses = {
    rose: {
      card: 'from-rose-100 to-rose-50/90 dark:from-rose-900/20 dark:to-rose-800/10 shadow-rose-200/50 dark:shadow-rose-900/30 hover:shadow-rose-200/60 dark:hover:shadow-rose-900/40 border border-rose-200/50 dark:border-rose-200/10',
      icon: 'bg-rose-500/15 dark:bg-rose-200/10 text-rose-600 dark:text-rose-200 ring-1 ring-rose-500/30 dark:ring-rose-200/10',
      title: 'text-rose-700 dark:text-rose-200/80',
      value: 'text-rose-700 dark:text-rose-200',
    },
    teal: {
      card: 'from-teal-100 to-teal-50/90 dark:from-teal-900/20 dark:to-teal-800/10 shadow-teal-200/50 dark:shadow-teal-900/30 hover:shadow-teal-200/60 dark:hover:shadow-teal-900/40 border border-teal-200/50 dark:border-teal-200/10',
      icon: 'bg-teal-500/15 dark:bg-teal-200/10 text-teal-600 dark:text-teal-200 ring-1 ring-teal-500/30 dark:ring-teal-200/10',
      title: 'text-teal-700 dark:text-teal-200/80',
      value: 'text-teal-700 dark:text-teal-200',
    },
    amber: {
      card: 'from-amber-100 to-amber-50/90 dark:from-amber-900/20 dark:to-amber-800/10 shadow-amber-200/50 dark:shadow-amber-900/30 hover:shadow-amber-200/60 dark:hover:shadow-amber-900/40 border border-amber-200/50 dark:border-amber-200/10',
      icon: 'bg-amber-500/15 dark:bg-amber-200/10 text-amber-600 dark:text-amber-200 ring-1 ring-amber-500/30 dark:ring-amber-200/10',
      title: 'text-amber-700 dark:text-amber-200/80',
      value: 'text-amber-700 dark:text-amber-200',
    },
    violet: {
      card: 'from-violet-100 to-violet-50/90 dark:from-violet-900/20 dark:to-violet-800/10 shadow-violet-200/50 dark:shadow-violet-900/30 hover:shadow-violet-200/60 dark:hover:shadow-violet-900/40 border border-violet-200/50 dark:border-violet-200/10',
      icon: 'bg-violet-500/15 dark:bg-violet-200/10 text-violet-600 dark:text-violet-200 ring-1 ring-violet-500/30 dark:ring-violet-200/10',
      title: 'text-violet-700 dark:text-violet-200/80',
      value: 'text-violet-700 dark:text-violet-200',
    },
  };

  return (
    <Card
      className={`bg-gradient-to-br ${colorClasses[color].card} shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl backdrop-blur-sm`}
    >
      <CardContent className="relative">
        <div className={`absolute top-4 right-4 p-2 rounded-full ${colorClasses[color].icon}`}>
          {icon}
        </div>
        <p className={`text-sm font-medium ${colorClasses[color].title} mb-3`}>{title}</p>
        <p className={`text-2xl font-bold ${colorClasses[color].value}`}>{value}</p>
      </CardContent>
    </Card>
  );
}
