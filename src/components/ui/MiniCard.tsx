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
      card: 'from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40',
      icon: 'bg-rose-200/50 dark:bg-rose-200/10 text-rose-700 dark:text-rose-200',
      title: 'text-rose-700/70 dark:text-rose-200/70',
      value: 'text-rose-700 dark:text-rose-200',
    },
    teal: {
      card: 'from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40',
      icon: 'bg-teal-200/50 dark:bg-teal-200/10 text-teal-700 dark:text-teal-200',
      title: 'text-teal-700/70 dark:text-teal-200/70',
      value: 'text-teal-700 dark:text-teal-200',
    },
    amber: {
      card: 'from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 shadow-amber-100/50 dark:shadow-amber-900/30 hover:shadow-amber-100/60 dark:hover:shadow-amber-900/40',
      icon: 'bg-amber-200/50 dark:bg-amber-200/10 text-amber-700 dark:text-amber-200',
      title: 'text-amber-700/70 dark:text-amber-200/70',
      value: 'text-amber-700 dark:text-amber-200',
    },
    violet: {
      card: 'from-violet-50 to-violet-100/50 dark:from-violet-900/20 dark:to-violet-800/10 shadow-violet-100/50 dark:shadow-violet-900/30 hover:shadow-violet-100/60 dark:hover:shadow-violet-900/40',
      icon: 'bg-violet-200/50 dark:bg-violet-200/10 text-violet-700 dark:text-violet-200',
      title: 'text-violet-700/70 dark:text-violet-200/70',
      value: 'text-violet-700 dark:text-violet-200',
    },
  };

  return (
    <Card
      className={`bg-gradient-to-br ${colorClasses[color].card} shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border-none`}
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
