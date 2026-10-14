import { observer } from 'mobx-react-lite';

import React, { FormEvent, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';

interface QuickAddTaskProps {
  className?: string;
  onCreated?: () => void;
}

export const QuickAddTask: React.FC<QuickAddTaskProps> = observer(({ className, onCreated }) => {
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
      onCreated?.();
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
        <div className="flex gap-2 w-full max-w-2xl items-center">
          <Input
            type="text"
            value={newTaskTitle}
            onChange={e => setNewTaskTitle(e.target.value)}
            placeholder={t('app.tasks.addPlaceholder')}
            fullWidth
          />
          <Button
            type="submit"
            disabled={addingTask || !newTaskTitle.trim()}
            className="flex items-center gap-2 flex-shrink-0"
          >
            {addingTask ? (
              <span className="animate-spin h-4 w-4 border-2 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full"></span>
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
