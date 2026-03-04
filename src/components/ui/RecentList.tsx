import { doc, updateDoc } from 'firebase/firestore';

import { ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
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
  onTaskUpdate?: () => void;
}

const earthTheme = {
  iconBg: 'bg-earth-primary/20 dark:bg-earth-primary-dark/20',
  iconText: 'text-earth-primary dark:text-earth-primary-dark',
  title: 'text-earth-primary dark:text-earth-primary-dark',
  button:
    'text-earth-primary hover:text-earth-primary dark:text-gray-300 dark:hover:text-earth-primary-dark',
  cardBg:
    'bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl',
  cardBorder: 'border border-earth-primary/20 dark:border-earth-primary-dark/20',
  itemBg: 'bg-white/90 dark:bg-white/10',
  itemBorder: 'border border-earth-primary/20 dark:border-earth-primary-dark/10',
  itemHoverBorder: 'hover:border-earth-primary/30 dark:hover:border-earth-primary-dark/20',
  itemTitle: 'text-earth-primary dark:text-earth-primary-dark',
  itemSubtitle: 'text-earth-primary/80 dark:text-gray-300',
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
  onTaskUpdate,
}: RecentListProps) {
  const theme = earthTheme;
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
                  'bg-earth-primary/40 dark:bg-earth-primary-dark/35 text-earth-primary dark:text-earth-primary-dark ring-1 ring-earth-primary/50 dark:ring-earth-primary-dark/45 font-semibold',
                  'bg-earth-secondary/40 dark:bg-earth-secondary-dark/35 text-earth-secondary dark:text-earth-secondary-dark ring-1 ring-earth-secondary/50 dark:ring-earth-secondary-dark/45 font-semibold',
                  'bg-earth-accent/40 dark:bg-earth-accent-dark/35 text-earth-accent-dark dark:text-earth-accent ring-1 ring-earth-accent/50 dark:ring-earth-accent-dark/45 font-semibold',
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
