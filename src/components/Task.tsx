'use client';

import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';

import { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';

interface TaskProps {
  task: {
    id: string;
    title: string;
    completed: boolean;
    dueDate?: string | Date;
    description?: string;
    tags?: string[];
    priority?: 'low' | 'medium' | 'high';
    userId?: string;
    recurrence?: {
      frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
      interval: number;
      endDate?: Date;
      scheduleType?: 'fromDueDate' | 'fromCompletion';
    };
  };
  onUpdate?: () => void;
}

export function Task({ task, onUpdate }: TaskProps) {
  const [user] = useAuthState(auth);
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [isDeleting, setIsDeleting] = useState(false);

  const calculateNextDueDate = (
    currentDueDate: Date,
    frequency: string,
    interval: number,
    scheduleType: 'fromDueDate' | 'fromCompletion' = 'fromDueDate'
  ): Date => {
    // If scheduling from completion, use current date as base
    const baseDate = scheduleType === 'fromCompletion' ? new Date() : new Date(currentDueDate);
    const nextDate = new Date(baseDate);

    switch (frequency) {
      case 'daily':
        nextDate.setDate(nextDate.getDate() + interval);
        break;
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + interval * 7);
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + interval);
        break;
      case 'yearly':
        nextDate.setFullYear(nextDate.getFullYear() + interval);
        break;
    }
    return nextDate;
  };

  const toggleComplete = async () => {
    const newStatus = !isCompleted;
    setIsCompleted(newStatus);

    try {
      const taskRef = doc(db, 'users', user?.uid || '', 'tasks', task.id);

      if (newStatus && task.recurrence) {
        // For recurring tasks, create a new instance with the next due date
        const currentDueDate =
          task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate as string);
        const nextDueDate = calculateNextDueDate(
          currentDueDate,
          task.recurrence.frequency,
          task.recurrence.interval,
          task.recurrence.scheduleType
        );

        // Check if we've reached the end date
        if (task.recurrence.endDate && nextDueDate > task.recurrence.endDate) {
          // If we've reached the end date, just mark the current task as completed
          await updateDoc(taskRef, {
            completed: true,
          });
        } else {
          // Create a new instance of the recurring task
          // Omit the id field and create a new task object
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { id, ...taskWithoutId } = task;
          await addDoc(collection(db, 'users', user?.uid || '', 'tasks'), {
            ...taskWithoutId,
            completed: false,
            dueDate: nextDueDate,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          // Mark the current task as completed
          await updateDoc(taskRef, {
            completed: true,
          });
        }
      } else {
        // For non-recurring tasks, just update the completion status
        await updateDoc(taskRef, {
          completed: newStatus,
        });
      }

      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error updating task:', error);
      setIsCompleted(!newStatus); // Revert back on error
    }
  };

  const deleteTask = async () => {
    setIsDeleting(true);

    try {
      const taskRef = doc(db, 'users', user?.uid || '', 'tasks', task.id);
      await deleteDoc(taskRef);

      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      setIsDeleting(false);
    }
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high':
        return 'bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200';
      case 'medium':
        return 'bg-amber-100/50 text-amber-700 dark:bg-amber-200/10 dark:text-amber-200';
      case 'low':
        return 'bg-emerald-100/50 text-emerald-700 dark:bg-emerald-200/10 dark:text-emerald-200';
      default:
        return 'bg-gray-100/50 text-gray-700 dark:bg-gray-200/10 dark:text-gray-200';
    }
  };

  const formatDueDate = (dateInput: string | Date) => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return 'Today';
    if (isTomorrow) return 'Tomorrow';

    return date.toLocaleDateString();
  };

  return (
    <Card className={`group transition-all duration-300 ${isCompleted ? 'opacity-60' : ''}`}>
      <CardHeader>
        <div className="flex w-full items-center justify-between">
          {task.priority && (
            <div className="mb-4">
              <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor()}`}>
                {task.priority}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Link href={`/app/tasks/${task.id}/edit`}>
              <Button variant="text" size="sm" className="text-gray-500 hover:text-blue-500">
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
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </Button>
            </Link>
            <Button
              variant="text"
              size="sm"
              onClick={deleteTask}
              disabled={isDeleting}
              className="text-gray-500 hover:text-red-500"
            >
              {isDeleting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current"></div>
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
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              )}
            </Button>
          </div>
        </div>

        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={toggleComplete}
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
                isCompleted
                  ? 'bg-emerald-500 border-emerald-500'
                  : 'border-gray-300 dark:border-gray-600'
              }`}
            >
              {isCompleted && (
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
            <Link href={`/app/tasks/${task.id}`} className="hover:underline">
              <span className={`${isCompleted ? 'line-through text-gray-500' : ''}`}>
                {task.title}
              </span>
            </Link>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {task.description && (
          <div className="text-gray-600 dark:text-gray-300 text-sm mt-4">{task.description}</div>
        )}
        {task.dueDate && (
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-8">
            Due: {formatDueDate(task.dueDate)}
            {task.recurrence && (
              <span className="ml-2 text-xs bg-teal-100/50 dark:bg-teal-200/10 text-teal-700 dark:text-teal-200 px-2 py-0.5 rounded-full">
                {task.recurrence.frequency.charAt(0).toUpperCase() +
                  task.recurrence.frequency.slice(1)}
                {task.recurrence.interval > 1 &&
                  ` every ${task.recurrence.interval} ${task.recurrence.frequency}s`}
                {task.recurrence.scheduleType === 'fromCompletion' && ' from completion'}
              </span>
            )}
          </div>
        )}
        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-4">
            {task.tags.map((tag: string, index: number) => {
              const colors = [
                'bg-blueGray-light/10 dark:bg-blueGray-dark/10 text-blueGray-dark dark:text-blueGray-light',
                'bg-skyBlue-light/10 dark:bg-skyBlue-dark/10 text-skyBlue-dark dark:text-skyBlue-light',
                'bg-mintGreen-light/10 dark:bg-mintGreen-dark/10 text-mintGreen-dark dark:text-mintGreen-light',
                'bg-creamYellow-light/10 dark:bg-creamYellow-dark/10 text-creamYellow-dark dark:text-creamYellow-light',
              ];
              return (
                <span
                  key={tag}
                  className={`px-2 py-0.5 rounded-full text-xs ${colors[index % colors.length]}`}
                >
                  {tag}
                </span>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
