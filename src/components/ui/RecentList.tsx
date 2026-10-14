import { doc, updateDoc } from 'firebase/firestore';

import { ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { tagChipClassName } from '@/components/ui/tagChipStyles';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';
import { showError } from '@/lib/toast';

interface RecentListProps {
  title: string;
  viewAllText: string;
  viewAllHref: string;
  items:
    | Array<{
        id: string;
        title: string;
        subtitle?: ReactNode;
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
          subtitle?: ReactNode;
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
  showCreateFirst?: boolean;
  onCreateFirst?: () => void;
  icon: ReactNode;
  onTaskUpdate?: () => void;
}

const theme = {
  iconBg: 'bg-blue-50 dark:bg-blue-500/10',
  iconText: 'text-blue-600 dark:text-blue-400',
  title: 'text-slate-900 dark:text-slate-100',
  button: 'text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300',
  itemBg: 'bg-white dark:bg-slate-800/50',
  itemBorder: 'border border-slate-200 dark:border-slate-700',
  itemHoverBorder: 'hover:border-blue-300 dark:hover:border-blue-500/30',
  itemTitle: 'text-slate-900 dark:text-slate-100',
  itemSubtitle: 'text-slate-500 dark:text-slate-400',
};

export function RecentList({
  title,
  viewAllText,
  viewAllHref,
  items,
  emptyText,
  createFirstText,
  createFirstHref,
  showCreateFirst = true,
  onCreateFirst,
  icon,
  onTaskUpdate,
}: RecentListProps) {
  const [user] = useAuthState(auth);
  const { t } = useTranslation();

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
      showError(t('app.tasks.errors.statusUpdateFailed'));
    }
  };

  const renderTaskItem = (item: {
    id: string;
    title: string;
    subtitle?: ReactNode;
    icon?: ReactNode;
    tags?: string[];
    href: string;
    completed?: boolean;
    isTask?: boolean;
  }) => (
    <div key={item.id} className="flex items-center gap-3">
      {item.isTask && (
        <button
          type="button"
          onClick={() => toggleTaskComplete(item.id, item.completed || false)}
          aria-label={item.completed ? t('app.tasks.markIncomplete') : t('app.tasks.markComplete')}
          className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors duration-200 ${
            item.completed
              ? 'bg-blue-600 border-blue-600 dark:bg-blue-500 dark:border-blue-500'
              : 'border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-400'
          }`}
        >
          <span className="sr-only">
            {item.completed ? t('app.tasks.markIncomplete') : t('app.tasks.markComplete')}
          </span>
          {item.completed && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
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
        className={`block px-4 py-3 rounded-lg ${theme.itemBg} ${theme.itemBorder} ${theme.itemHoverBorder} transition-colors duration-200 flex-1`}
      >
        <div className="flex items-center justify-between gap-3">
          <h3
            className={`font-medium text-sm ${theme.itemTitle} ${item.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}
          >
            {item.title}
          </h3>
          {item.icon}
        </div>
        <div className="flex items-center justify-between mt-1.5">
          {item.subtitle && <p className={`text-xs ${theme.itemSubtitle}`}>{item.subtitle}</p>}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {item.tags.map((tag: string, index: number) => (
                <span key={tag} className={tagChipClassName(index)}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );

  return (
    <Card className="h-fit">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 ${theme.iconBg} rounded-xl`}>
            <div className={theme.iconText}>{icon}</div>
          </div>
          <CardTitle className={`text-lg font-semibold ${theme.title}`}>{title}</CardTitle>
        </div>
        <Link href={viewAllHref}>
          <Button variant="text" size="sm" className={theme.button}>
            {viewAllText}
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <div className="space-y-4">
            {'items' in items[0]
              ? (
                  items as Array<{
                    title: string;
                    items: Array<{
                      id: string;
                      title: string;
                      subtitle?: ReactNode;
                      icon?: ReactNode;
                      tags?: string[];
                      href: string;
                      completed?: boolean;
                      isTask?: boolean;
                    }>;
                  }>
                ).map(group => (
                  <div key={group.title} className="space-y-2">
                    <h3
                      className={`text-xs font-semibold uppercase tracking-wider ${theme.itemSubtitle}`}
                    >
                      {group.title}
                      <span className="ml-1.5 text-xs opacity-60">({group.items.length})</span>
                    </h3>
                    <div className="space-y-2">{group.items.map(item => renderTaskItem(item))}</div>
                  </div>
                ))
              : (
                  items as Array<{
                    id: string;
                    title: string;
                    subtitle?: ReactNode;
                    icon?: ReactNode;
                    tags?: string[];
                    href: string;
                    completed?: boolean;
                    isTask?: boolean;
                  }>
                ).map(item => renderTaskItem(item))}
          </div>
        ) : (
          <EmptyState className={theme.itemSubtitle}>
            <p>{emptyText}</p>
            {showCreateFirst ? (
              onCreateFirst ? (
                <Button variant="text" className="mt-2" onClick={onCreateFirst}>
                  {createFirstText}
                </Button>
              ) : (
                <Link href={createFirstHref}>
                  <Button variant="text" className="mt-2">
                    {createFirstText}
                  </Button>
                </Link>
              )
            ) : null}
          </EmptyState>
        )}
      </CardContent>
    </Card>
  );
}
