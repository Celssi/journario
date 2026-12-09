import { ReactNode } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { TagChip } from '@/components/ui/TagChip';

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
        }>;
      }>;
  emptyText: string;
  createFirstText: string;
  createFirstHref: string;
  showCreateFirst?: boolean;
  onCreateFirst?: () => void;
  icon: ReactNode;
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
}: RecentListProps) {
  const renderItem = (item: {
    id: string;
    title: string;
    subtitle?: ReactNode;
    icon?: ReactNode;
    tags?: string[];
    href: string;
  }) => (
    <Link
      key={item.id}
      href={item.href}
      className={`block px-4 py-3 rounded-lg ${theme.itemBg} ${theme.itemBorder} ${theme.itemHoverBorder} transition-colors duration-200`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className={`font-medium text-sm ${theme.itemTitle}`}>{item.title}</h3>
        {item.icon}
      </div>
      <div className="flex items-center justify-between mt-1.5">
        {item.subtitle && <p className={`text-xs ${theme.itemSubtitle}`}>{item.subtitle}</p>}
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.tags.map((tag: string, index: number) => (
              <TagChip key={tag} tag={tag} index={index} />
            ))}
          </div>
        )}
      </div>
    </Link>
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
                    <div className="space-y-2">{group.items.map(item => renderItem(item))}</div>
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
                  }>
                ).map(item => renderItem(item))}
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
