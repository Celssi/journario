'use client';

import { CheckSquare } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { FormEvent, useEffect, useState } from 'react';

import Link from 'next/link';

import { Task } from '@/components/Task';
import { Button } from '@/components/ui/Button';
import { Disclosure } from '@/components/ui/Disclosure';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';
import { Task as TaskType, groupTasks } from '@/utils/tasks';

type TaskGroup = {
  title: string;
  tasks: TaskType[];
};

const TasksPage = observer(() => {
  const { t } = useTranslation();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);

  // Use MobX store instead of local state
  const { tasks, loading, showCompleted, sortBy, sortOrder, uniqueTags, selectedTag } = TasksStore;

  // Fetch tasks when component mounts or when filtering options change
  useEffect(() => {
    // Call the method directly on the store
    TasksStore.fetchTasks();
  }, []); // Empty dependency array since we're using the store methods directly

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) return;

    try {
      setAddingTask(true);

      await TasksStore.addTask({
        title: newTaskTitle.trim(),
        priority: 'medium',
      });

      setNewTaskTitle('');
    } catch (error) {
      console.error('Error adding task:', error);
    } finally {
      setAddingTask(false);
    }
  };

  const groupTasksByDate = (): TaskGroup[] => {
    // Get filtered tasks from the store
    const filteredTasks = TasksStore.getFilteredTasks();

    // Group and return the tasks
    const groups = groupTasks(filteredTasks, t);
    return groups.map(group => ({
      title: group.title,
      tasks: group.items.map(item => {
        const task = filteredTasks.find(t => t.id === item.id);
        if (!task) {
          throw new Error(`Task not found: ${item.id}`);
        }
        return task;
      }),
    }));
  };

  if (loading && !tasks.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-600 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-800 dark:text-teal-200/70">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-amber-400 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
          {t('app.tasks.title')}
        </h1>
        <Link href="/app/tasks/new">
          <Button
            variant="primary"
            className="flex items-center gap-2 bg-teal-200 hover:bg-teal-300 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-800 dark:text-teal-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            {t('app.tasks.newTask')}
          </Button>
        </Link>
      </div>

      <div className="space-y-6">
        {/* Mobile filters */}
        <div className="md:hidden">
          <Disclosure title={t('app.tasks.filters.title')} defaultOpen={false}>
            <div className="space-y-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => TasksStore.setShowCompleted(!showCompleted)}
                className={`flex items-center gap-2 transition-colors bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200 w-full justify-center`}
              >
                <CheckSquare className="h-4 w-4" />
                {showCompleted ? t('app.tasks.hideCompleted') : t('app.tasks.showCompleted')}
              </Button>

              <div className="space-y-4">
                <Select
                  value={selectedTag || ''}
                  onChange={e => TasksStore.setSelectedTag(e.target.value || null)}
                  options={[
                    { value: '', label: t('app.tasks.filters.allTags') },
                    ...uniqueTags.map(tag => ({
                      value: tag,
                      label: tag,
                    })),
                  ]}
                  fullWidth
                />

                <Select
                  value={sortBy}
                  onChange={e =>
                    TasksStore.setSortBy(e.target.value as 'createdAt' | 'dueDate' | 'priority')
                  }
                  options={[
                    { value: 'createdAt', label: t('app.tasks.sortByCreated') },
                    { value: 'dueDate', label: t('app.tasks.sortByDue') },
                    { value: 'priority', label: t('app.tasks.sortByPriority') },
                  ]}
                  fullWidth
                />

                <Select
                  value={sortOrder}
                  onChange={e => TasksStore.setSortOrder(e.target.value as 'asc' | 'desc')}
                  options={[
                    { value: 'asc', label: t('app.tasks.sortOrderAsc') },
                    { value: 'desc', label: t('app.tasks.sortOrderDesc') },
                  ]}
                  fullWidth
                />
              </div>
            </div>
          </Disclosure>
        </div>

        {/* Desktop filters */}
        <div className="hidden md:block">
          <div className="flex flex-col gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => TasksStore.setShowCompleted(!showCompleted)}
              className={`flex items-center gap-2 transition-colors bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200 w-full sm:w-fit justify-center sm:justify-start`}
            >
              <CheckSquare className="h-4 w-4" />
              {showCompleted ? t('app.tasks.hideCompleted') : t('app.tasks.showCompleted')}
            </Button>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="space-y-2">
                <Select
                  value={selectedTag || ''}
                  onChange={e => TasksStore.setSelectedTag(e.target.value || null)}
                  options={[
                    { value: '', label: t('app.tasks.filters.allTags') },
                    ...uniqueTags.map(tag => ({
                      value: tag,
                      label: tag,
                    })),
                  ]}
                  fullWidth={false}
                />
              </div>

              <div className="space-y-2">
                <Select
                  value={sortBy}
                  onChange={e =>
                    TasksStore.setSortBy(e.target.value as 'createdAt' | 'dueDate' | 'priority')
                  }
                  options={[
                    { value: 'createdAt', label: t('app.tasks.sortByCreated') },
                    { value: 'dueDate', label: t('app.tasks.sortByDue') },
                    { value: 'priority', label: t('app.tasks.sortByPriority') },
                  ]}
                  fullWidth={false}
                />
              </div>

              <div className="space-y-2">
                <Select
                  value={sortOrder}
                  onChange={e => TasksStore.setSortOrder(e.target.value as 'asc' | 'desc')}
                  options={[
                    { value: 'asc', label: t('app.tasks.sortOrderAsc') },
                    { value: 'desc', label: t('app.tasks.sortOrderDesc') },
                  ]}
                  fullWidth={false}
                />
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleAddTask} className="flex gap-3">
          <div className="flex gap-2 w-full max-w-2xl items-center justify-between">
            <Input
              type="text"
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              placeholder={t('app.tasks.addPlaceholder')}
              className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 focus:border-emerald-500 dark:focus:border-emerald-500 h-12 px-3"
              fullWidth
            />
            <Button
              type="submit"
              disabled={addingTask || !newTaskTitle.trim()}
              className="flex items-center gap-2 bg-teal-200 hover:bg-teal-300 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-800 dark:text-teal-200 h-12 px-5"
            >
              {addingTask ? (
                <span className="animate-spin h-4 w-4 border-2 border-teal-700 dark:border-teal-300 border-t-transparent dark:border-t-transparent rounded-full"></span>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              )}
              {t('common.add')}
            </Button>
          </div>
        </form>

        {/* Task Groups */}
        <div className="space-y-8">
          {groupTasksByDate().map(group => (
            <div key={group.title} className="space-y-4">
              <h2 className="text-2xl font-semibold text-teal-800 dark:text-teal-200">
                {group.title}
              </h2>
              <div className="space-y-4">
                {group.tasks.map(task => (
                  <Task key={task.id} task={task} onUpdate={() => TasksStore.fetchTasks()} />
                ))}
              </div>
            </div>
          ))}

          {groupTasksByDate().length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-xl font-medium text-gray-500 dark:text-gray-400 mb-2">
                {t('app.tasks.noTasks')}
              </h3>
              <p className="text-gray-400 dark:text-gray-500">{t('app.tasks.createTaskHint')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default TasksPage;
