import { observer } from 'mobx-react-lite';

import React, { FormEvent, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';

interface QuickAddTaskProps {
  className?: string;
}

export const QuickAddTask: React.FC<QuickAddTaskProps> = observer(({ className }) => {
  const { t } = useTranslation();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) return;

    try {
      setAddingTask(true);

      const result = await TasksStore.addTask({
        title: newTaskTitle.trim(),
        priority: 'medium',
      });

      if (result === 'limit-reached') {
        setShowLimitDialog(true);
        return;
      }

      setNewTaskTitle('');
    } catch (error) {
      console.error('Error adding task:', error);
    } finally {
      setAddingTask(false);
    }
  };

  return (
    <>
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="task"
      />
      <form onSubmit={handleAddTask} className={`flex gap-3 ${className || ''}`}>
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
    </>
  );
});
