import { observer } from 'mobx-react-lite';

import { ReactNode } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { TagChip } from '@/components/ui/TagChip';
import { useTranslation } from '@/hooks/useTranslation';
import { showError } from '@/lib/toast';
import { Task } from '@/models/task';
import { ErrorStore, TasksStore, UIStore } from '@/stores';
import { setTaskCompleted } from '@/utils/taskCompletion';
import { shouldShowPriorityBadge } from '@/utils/taskUtils';
import { groupTasks } from '@/utils/tasks';

interface DashboardTaskListProps {
  title: string;
  viewAllText: string;
  viewAllHref: string;
  /** Text of the link to the full tasks overview in the card footer. */
  goToTasksText: string;
  /** Where the footer link navigates, e.g. `/app/tasks`. */
  goToTasksHref: string;
  /** Open tasks to show, e.g. `TasksStore.getOpenTasks()`. */
  tasks: Task[];
  /** True when the user has tasks but every one of them is completed. */
  allTasksDone: boolean;
  createFirstText: string;
  onCreateFirst: () => void;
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

function getPriorityColor(priority?: Task['priority']) {
  switch (priority) {
    case 'high':
      return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium';
    case 'medium':
      return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium';
    case 'low':
      return 'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 font-medium';
    default:
      return 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-medium';
  }
}

export const DashboardTaskList = observer(function DashboardTaskList({
  title,
  viewAllText,
  viewAllHref,
  goToTasksText,
  goToTasksHref,
  tasks,
  allTasksDone,
  createFirstText,
  onCreateFirst,
  icon,
}: DashboardTaskListProps) {
  const { t } = useTranslation();
  const groups = groupTasks(tasks, t);

  const toggleComplete = async (taskId: string, completed: boolean) => {
    const task = tasks.find(candidate => candidate.id === taskId);
    if (!task) return;

    UIStore.setLoading(`completeTask_${taskId}`, true);
    try {
      // Completing a recurring task also creates its next occurrence.
      const updated = await setTaskCompleted(task, completed);
      if (!updated) throw new Error('Task status update failed');
      // Refetch so the dashboard reflects the change (e.g. a recurring task's
      // next occurrence) without requiring a navigation.
      await TasksStore.fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      showError(t('app.tasks.errors.statusUpdateFailed'));
      ErrorStore.addError(t('app.tasks.errors.updateFailed'), 'DashboardTaskList', 'error');
      // Reload the list so a partially written change never stays out of sync
      // with the database.
      await TasksStore.fetchTasks();
    } finally {
      UIStore.setLoading(`completeTask_${taskId}`, false);
    }
  };

  return (
    <Card className="h-fit">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={`p-2 shrink-0 ${theme.iconBg} rounded-xl`}>
            <div className={theme.iconText}>{icon}</div>
          </div>
          {/* min-w-0 + break-words so a long title wraps instead of squeezing
              the header or forcing horizontal scroll on narrow screens. */}
          <CardTitle
            className={`min-w-0 break-words text-base font-semibold sm:text-lg ${theme.title}`}
          >
            {title}
          </CardTitle>
        </div>
        <Link href={viewAllHref}>
          <Button variant="text" size="sm" className={theme.button}>
            {viewAllText}
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {tasks.length > 0 ? (
          <div className="space-y-4">
            {groups.map(group => (
              <div key={group.title} className="space-y-2">
                <h3
                  className={`text-xs font-semibold uppercase tracking-wider ${theme.itemSubtitle}`}
                >
                  {group.title}
                  <span className="ml-1.5 text-xs opacity-60">({group.items.length})</span>
                </h3>
                <div className="space-y-2">
                  {group.items.map(groupItem => {
                    const task = tasks.find(candidate => candidate.id === groupItem.id);
                    const isLoading = UIStore.isLoading(`completeTask_${groupItem.id}`);
                    return (
                      <div key={groupItem.id} className="flex min-w-0 items-start gap-3">
                        {/* Touch target is at least 44px on small screens; the visible
                            ring stays small and centred inside it. */}
                        <button
                          type="button"
                          onClick={() => toggleComplete(groupItem.id, true)}
                          disabled={isLoading}
                          aria-label={t('app.tasks.markComplete')}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
                        >
                          <span
                            aria-hidden="true"
                            className="h-5 w-5 rounded-full border-2 border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-400 flex items-center justify-center transition-colors duration-200"
                          />
                          <span className="sr-only">{t('app.tasks.markComplete')}</span>
                        </button>
                        <Link
                          href={groupItem.href}
                          className={`block min-w-0 flex-1 px-4 py-3 rounded-lg ${theme.itemBg} ${theme.itemBorder} ${theme.itemHoverBorder} transition-colors duration-200`}
                        >
                          <div className="flex min-w-0 items-start justify-between gap-3">
                            {/* break-words keeps long task titles inside the row
                                instead of overflowing or widening the page. */}
                            <h3
                              className={`min-w-0 break-words font-medium text-sm ${theme.itemTitle}`}
                            >
                              {task?.title ?? groupItem.title}
                            </h3>
                            {task && shouldShowPriorityBadge(task.priority) && (
                              <span
                                className={`shrink-0 px-2 py-0.5 text-xs rounded-full ${getPriorityColor(task.priority)}`}
                              >
                                {t(`app.tasks.form.priority.${task.priority}`)}
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                            <p className={`min-w-0 break-words text-xs ${theme.itemSubtitle}`}>
                              {groupItem.subtitle}
                            </p>
                            {groupItem.tags && groupItem.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {groupItem.tags.map((tag: string, index: number) => (
                                  <TagChip key={tag} tag={tag} index={index} />
                                ))}
                              </div>
                            )}
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {/* Link to the full tasks view. Lives in the card footer so it never
                takes space away from the task list itself on mobile. */}
            <div className="pt-1">
              <Link
                href={goToTasksHref}
                data-testid="dashboard-go-to-tasks-list"
                className={`inline-flex items-center gap-1 text-sm font-medium rounded ${theme.button} focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900`}
              >
                {goToTasksText}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>
        ) : (
          <EmptyState className={theme.itemSubtitle}>
            <p>
              {allTasksDone
                ? t('app.dashboard.pendingTasks.allDone')
                : t('app.dashboard.pendingTasks.noTasks')}
            </p>
            <Button variant="text" className="mt-2" onClick={onCreateFirst}>
              {createFirstText}
            </Button>
            <Link
              href={goToTasksHref}
              data-testid="dashboard-go-to-tasks-empty"
              className={`mt-2 inline-block text-sm font-medium ${theme.button} rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900`}
            >
              {goToTasksText}
            </Link>
          </EmptyState>
        )}
      </CardContent>
    </Card>
  );
});
