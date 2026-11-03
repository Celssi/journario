import { observer } from 'mobx-react-lite';

import React, { FormEvent, useState } from 'react';

import { Composer } from '@/components/ui/Composer';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';

interface QuickAddTaskProps {
  className?: string;
  onCreated?: () => void;
  onOpenFullForm?: () => void;
}

export const QuickAddTask: React.FC<QuickAddTaskProps> = observer(
  ({ className, onCreated, onOpenFullForm }) => {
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
        <div className={className}>
          <Composer
            value={newTaskTitle}
            onChange={setNewTaskTitle}
            onSubmit={handleAddTask}
            placeholder={t('app.tasks.addPlaceholder')}
            submitLabel={t('app.dashboard.quickAdd.addTask')}
            busy={addingTask}
          />
          {onOpenFullForm && (
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={onOpenFullForm}
                className="text-xs font-medium text-blue-700 hover:underline dark:text-blue-300"
              >
                {t('app.tasks.addWithDetails')}
              </button>
            </div>
          )}
        </div>
      </>
    );
  }
);
