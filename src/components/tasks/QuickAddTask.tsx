import { Plus } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import React, { FormEvent, useState } from 'react';

import { Composer } from '@/components/ui/Composer';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';

interface QuickAddTaskProps {
  className?: string;
  onCreated?: () => void;
  onOpenFullForm?: () => void;
  title?: string;
  onTitleChange?: (title: string) => void;
}

export const QuickAddTask: React.FC<QuickAddTaskProps> = observer(
  ({ className, onCreated, onOpenFullForm, title, onTitleChange }) => {
    const { t } = useTranslation();
    const [internalTitle, setInternalTitle] = useState('');
    const newTaskTitle = title !== undefined ? title : internalTitle;
    const setNewTaskTitle = onTitleChange ?? setInternalTitle;
    const [addingTask, setAddingTask] = useState(false);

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
        onCreated?.();
      } catch (error) {
        console.error('Error adding task:', error);
      } finally {
        setAddingTask(false);
      }
    };

    return (
      <>
        <div className={className}>
          <Composer
            value={newTaskTitle}
            onChange={setNewTaskTitle}
            onSubmit={handleAddTask}
            placeholder={t('app.tasks.addPlaceholder')}
            submitLabel={t('app.dashboard.quickAdd.addTask')}
            busy={addingTask}
            icon={Plus}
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
