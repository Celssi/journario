import { doc, updateDoc } from 'firebase/firestore';

import { ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';
import { showError } from '@/lib/toast';

type ColorTheme = 'rose' | 'teal' | 'amber' | 'violet';

interface RecentListProps {
  title: string;
  viewAllText: string;
  viewAllHref: string;
  items:
    | Array<{
        id: string;
        title: string;
        subtitle?: string;
        icon?: ReactNode;
        tags?: string[];
        href: string;
        completed?: boolean;
        isTask?: boolean;
      }>
    | Array<{
        title: string;
        items: Array<{
          id: string;
          title: string;
          subtitle?: string;
          icon?: ReactNode;
          tags?: string[];
          href: string;
          completed?: boolean;
          isTask?: boolean;
        }>;
      }>;
  emptyText: string;
  createFirstText: string;
  createFirstHref: string;
  icon: ReactNode;
  color: ColorTheme;
  onTaskUpdate?: () => void;
}

const colorThemes = {
  rose: {
    iconBg: 'bg-rose-500/10 dark:bg-rose-200/10',
    iconText: 'text-rose-600 dark:text-rose-200',
    title: 'text-rose-700 dark:text-rose-200',
    button: 'text-rose-600 hover:text-rose-700 dark:text-rose-200/70 dark:hover:text-rose-200',
    cardBg:
      'bg-gradient-to-br from-rose-100 to-rose-50/80 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-200/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-200/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl',
    cardBorder: 'border border-rose-200/50 dark:border-rose-200/10',
    itemBg: 'bg-white/90 dark:bg-white/5',
    itemBorder: 'border border-rose-200 dark:border-rose-200/10',
    itemHoverBorder: 'hover:border-rose-300 dark:hover:border-rose-300/20',
    itemTitle: 'text-rose-700 dark:text-rose-200',
    itemSubtitle: 'text-rose-600 dark:text-rose-200/70',
  },
  teal: {
    iconBg: 'bg-teal-200/50 dark:bg-teal-200/10',
    iconText: 'text-teal-700 dark:text-teal-200',
    title: 'text-teal-700 dark:text-teal-200',
    button: 'text-teal-600/70 hover:text-teal-700 dark:text-teal-200/70 dark:hover:text-teal-200',
    cardBg:
      'bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-200/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-200/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl',
    cardBorder: 'border-none',
    itemBg: 'bg-white/80 dark:bg-white/5',
    itemBorder: 'border border-teal-300 dark:border-teal-200/10',
    itemHoverBorder: 'hover:border-teal-400 dark:hover:border-teal-300/20',
    itemTitle: 'text-teal-700 dark:text-teal-200',
    itemSubtitle: 'text-teal-600 dark:text-teal-200/70',
  },
  amber: {
    iconBg: 'bg-amber-200/50 dark:bg-amber-200/10',
    iconText: 'text-amber-700 dark:text-amber-200',
    title: 'text-amber-700 dark:text-amber-200',
    button:
      'text-amber-600/70 hover:text-amber-700 dark:text-amber-200/70 dark:hover:text-amber-200',
    cardBg:
      'bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 shadow-lg shadow-amber-100/50 dark:shadow-amber-900/30 hover:shadow-xl hover:shadow-amber-100/60 dark:hover:shadow-amber-900/40 transition-all duration-300 rounded-2xl',
    cardBorder: 'border-none',
    itemBg: 'bg-white/80 dark:bg-white/5',
    itemBorder: 'border border-amber-200 dark:border-amber-200/10',
    itemHoverBorder: 'hover:border-amber-300 dark:hover:border-amber-300/20',
    itemTitle: 'text-amber-700 dark:text-amber-200',
    itemSubtitle: 'text-amber-600 dark:text-amber-200/70',
  },
  violet: {
    iconBg: 'bg-violet-200/50 dark:bg-violet-200/10',
    iconText: 'text-violet-700 dark:text-violet-200',
    title: 'text-violet-700 dark:text-violet-200',
    button:
      'text-violet-600/70 hover:text-violet-700 dark:text-violet-200/70 dark:hover:text-violet-200',
    cardBg:
      'bg-gradient-to-br from-violet-50 to-violet-100/50 dark:from-violet-900/20 dark:to-violet-800/10 shadow-lg shadow-violet-100/50 dark:shadow-violet-900/30 hover:shadow-xl hover:shadow-violet-100/60 dark:hover:shadow-violet-900/40 transition-all duration-300 rounded-2xl',
    cardBorder: 'border-none',
    itemBg: 'bg-white/80 dark:bg-white/5',
    itemBorder: 'border border-violet-200 dark:border-violet-200/10',
    itemHoverBorder: 'hover:border-violet-300 dark:hover:border-violet-300/20',
    itemTitle: 'text-violet-700 dark:text-violet-200',
    itemSubtitle: 'text-violet-600 dark:text-violet-200/70',
  },
};

export function RecentList({
  title,
  viewAllText,
  viewAllHref,
  items,
  emptyText,
  createFirstText,
  createFirstHref,
  icon,
  color,
  onTaskUpdate,
}: RecentListProps) {
  const theme = colorThemes[color];
  const [user] = useAuthState(auth);

  const toggleTaskComplete = async (taskId: string, currentStatus: boolean) => {
    if (!user) return;

    try {
      const taskRef = doc(db, 'users', user.uid, 'tasks', taskId);
      await updateDoc(taskRef, {
        completed: !currentStatus,
      });

      if (onTaskUpdate) {
        onTaskUpdate();
      }
    } catch (error) {
      console.error('Error updating task:', error);
      showError('Failed to update task status');
    }
  };

  const renderTaskItem = (item: {
    id: string;
    title: string;
    subtitle?: string;
    icon?: ReactNode;
    tags?: string[];
    href: string;
    completed?: boolean;
    isTask?: boolean;
  }) => (
    <div key={item.id} className="flex items-center gap-2">
      {item.isTask && (
        <button
          onClick={() => toggleTaskComplete(item.id, item.completed || false)}
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
            item.completed
              ? 'bg-emerald-500 border-emerald-500'
              : 'border-gray-300 dark:border-gray-600'
          }`}
        >
          {item.completed && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>
      )}
      <Link
        href={item.href}
        className={`block p-4 rounded-xl ${theme.itemBg} ${theme.itemBorder} ${theme.itemHoverBorder} transition-all duration-200 shadow-sm hover:shadow-md flex-1`}
      >
        <div className="flex items-center justify-between">
          <h3
            className={`font-semibold ${theme.itemTitle} ${item.completed ? 'line-through text-gray-500' : ''}`}
          >
            {item.title}
          </h3>
          {item.icon}
        </div>
        <div className="flex items-center justify-between mt-2">
          {item.subtitle && <p className={`text-sm ${theme.itemSubtitle}`}>{item.subtitle}</p>}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {item.tags.map((tag: string, index: number) => {
                const colors = [
                  'bg-blueGray-light/30 dark:bg-blueGray-dark/10 text-blueGray-dark dark:text-blueGray-light ring-1 ring-blueGray-light/50 dark:ring-blueGray-dark/20',
                  'bg-skyBlue-light/30 dark:bg-skyBlue-dark/10 text-skyBlue-dark dark:text-skyBlue-light ring-1 ring-skyBlue-light/50 dark:ring-skyBlue-dark/20',
                  'bg-mintGreen-light/30 dark:bg-mintGreen-dark/10 text-mintGreen-dark dark:text-mintGreen-light ring-1 ring-mintGreen-light/50 dark:ring-mintGreen-dark/20',
                  'bg-creamYellow-light/30 dark:bg-creamYellow-dark/10 text-creamYellow-dark dark:text-creamYellow-light ring-1 ring-creamYellow-light/50 dark:ring-creamYellow-dark/20',
                ];
                return (
                  <span
                    key={tag}
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[index % colors.length]}`}
                  >
                    {tag}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </Link>
    </div>
  );

  return (
    <Card className={`${theme.cardBg} ${theme.cardBorder} h-fit backdrop-blur-sm`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className={`p-2 ${theme.iconBg} rounded-full`}>
            <div className={theme.iconText}>{icon}</div>
          </div>
          <CardTitle className={`text-xl font-bold ${theme.title}`}>{title}</CardTitle>
        </div>
        <Link href={viewAllHref}>
          <Button variant="text" size="sm" className={theme.button}>
            {viewAllText}
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <div className="space-y-6">
            {'items' in items[0]
              ? // Grouped items
                (
                  items as Array<{
                    title: string;
                    items: Array<{
                      id: string;
                      title: string;
                      subtitle?: string;
                      icon?: ReactNode;
                      tags?: string[];
                      href: string;
                      completed?: boolean;
                      isTask?: boolean;
                    }>;
                  }>
                ).map(group => (
                  <div key={group.title} className="space-y-4">
                    <h3 className={`text-sm font-semibold ${theme.itemSubtitle}`}>
                      {group.title}
                      <span className="ml-2 text-xs opacity-70">({group.items.length})</span>
                    </h3>
                    <div className="space-y-4">{group.items.map(item => renderTaskItem(item))}</div>
                  </div>
                ))
              : // Regular items
                (
                  items as Array<{
                    id: string;
                    title: string;
                    subtitle?: string;
                    icon?: ReactNode;
                    tags?: string[];
                    href: string;
                    completed?: boolean;
                    isTask?: boolean;
                  }>
                ).map(item => renderTaskItem(item))}
          </div>
        ) : (
          <div className={`text-center py-8 ${theme.itemSubtitle}`}>
            <p>{emptyText}</p>
            <Link href={createFirstHref}>
              <Button variant="text" className={`mt-2 ${theme.title} hover:${theme.itemTitle}`}>
                {createFirstText}
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
