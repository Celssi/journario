'use client';

import { deleteDoc, doc, updateDoc } from 'firebase/firestore';

import { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { auth, db } from '@/lib/firebase';

interface TodoProps {
  todo: {
    id: string;
    title: string;
    completed: boolean;
    dueDate?: string | Date;
    description?: string;
    tags?: string[];
    priority?: 'low' | 'medium' | 'high';
    userId?: string;
  };
  onUpdate?: () => void;
}

export function Todo({ todo, onUpdate }: TodoProps) {
  const [user] = useAuthState(auth);
  const [isCompleted, setIsCompleted] = useState(todo.completed);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const toggleComplete = async () => {
    const newStatus = !isCompleted;
    setIsCompleted(newStatus);

    try {
      const todoRef = doc(db, 'users', user?.uid || '', 'todos', todo.id);
      await updateDoc(todoRef, {
        completed: newStatus,
      });

      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error updating todo:', error);
      setIsCompleted(!newStatus); // Revert back on error
    }
  };

  const deleteTodo = async () => {
    setIsDeleting(true);

    try {
      const todoRef = doc(db, 'users', user?.uid || '', 'todos', todo.id);
      await deleteDoc(todoRef);

      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
      setIsDeleting(false);
    }
  };

  const getPriorityColor = () => {
    switch (todo.priority) {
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
    <div
      className={`group p-4 rounded-xl transition-all duration-300 ${
        isCompleted
          ? 'bg-gradient-to-br from-emerald-50 to-emerald-100/80 dark:from-emerald-900/40 dark:to-emerald-800/30 shadow-lg shadow-emerald-100/50 dark:shadow-emerald-900/30'
          : 'bg-gradient-to-br from-teal-50 to-teal-100/80 dark:from-teal-900/40 dark:to-teal-800/30 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={toggleComplete}
          className={`mt-0.5 h-5 w-5 rounded-full flex-shrink-0 transition-colors ${
            isCompleted
              ? 'bg-emerald-200 dark:bg-emerald-200/20 flex items-center justify-center'
              : 'border-2 border-teal-300 dark:border-teal-300/50 hover:border-teal-400 dark:hover:border-teal-300'
          }`}
          aria-label={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {isCompleted && (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3 w-3 text-emerald-700 dark:text-emerald-200"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div
            className="flex items-start justify-between gap-2 cursor-pointer"
            onClick={() => setShowDetails(!showDetails)}
          >
            <h3
              className={`font-medium truncate ${
                isCompleted
                  ? 'line-through text-emerald-600/70 dark:text-emerald-200/70'
                  : 'text-teal-700 dark:text-teal-200'
              }`}
            >
              {todo.title}
            </h3>

            <div className="flex flex-shrink-0 items-center gap-2">
              {todo.priority && (
                <span className={`text-xs px-2 py-1 rounded-lg ${getPriorityColor()}`}>
                  {todo.priority}
                </span>
              )}

              {todo.dueDate && (
                <span
                  className={`text-xs px-2 py-1 rounded-lg ${
                    new Date(todo.dueDate) < new Date() && !isCompleted
                      ? 'bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200'
                      : 'bg-teal-100/50 text-teal-700 dark:bg-teal-200/10 dark:text-teal-200'
                  }`}
                >
                  {formatDueDate(todo.dueDate)}
                </span>
              )}
            </div>
          </div>

          {showDetails && (
            <div className="mt-2 space-y-2">
              {todo.description && (
                <p className="text-sm text-teal-600/70 dark:text-teal-200/70">{todo.description}</p>
              )}

              {todo.tags && todo.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {todo.tags.map(tag => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 rounded-lg bg-white/50 dark:bg-white/5 text-teal-600/70 dark:text-teal-200/70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex pt-2 gap-2">
                <Link href={`/app/todos/${todo.id}/edit`} className="flex-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
                  >
                    Edit
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
                  onClick={deleteTodo}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
