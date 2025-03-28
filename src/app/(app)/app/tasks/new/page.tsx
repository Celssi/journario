'use client';

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

import { FormEvent, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { auth, db } from '@/lib/firebase';

type Priority = 'low' | 'medium' | 'high';

export default function NewTaskPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError('You must be logged in to add a task');
      return;
    }

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const taskData = {
        title: title.trim(),
        description: description.trim() || null,
        completed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        priority,
        tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
        dueDate: dueDate ? new Date(dueDate) : null,
      };

      await addDoc(collection(db, 'users', user.uid, 'tasks'), taskData);

      router.push('/app/tasks');
    } catch (error) {
      console.error('Error adding task:', error);
      setError('Failed to add task. Please try again.');
      setIsSubmitting(false);
    }
  };

  const getPriorityClasses = (value: Priority) => {
    const baseClasses =
      'py-2 px-4 rounded-lg text-sm font-medium focus:outline-none transition-colors duration-200';

    if (priority === value) {
      switch (value) {
        case 'low':
          return `${baseClasses} bg-emerald-100/50 text-emerald-700 dark:bg-emerald-200/10 dark:text-emerald-200 ring-2 ring-emerald-300 dark:ring-emerald-300/20`;
        case 'medium':
          return `${baseClasses} bg-amber-100/50 text-amber-700 dark:bg-amber-200/10 dark:text-amber-200 ring-2 ring-amber-300 dark:ring-amber-300/20`;
        case 'high':
          return `${baseClasses} bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200 ring-2 ring-rose-300 dark:ring-rose-300/20`;
      }
    } else {
      switch (value) {
        case 'low':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-emerald-600/70 dark:text-emerald-200/70 hover:bg-emerald-100/50 dark:hover:bg-emerald-200/10`;
        case 'medium':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-amber-600/70 dark:text-amber-200/70 hover:bg-amber-100/50 dark:hover:bg-amber-200/10`;
        case 'high':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/10`;
      }
    }
  };

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-200 to-amber-200 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
          New Task
        </h1>
        <Link href="/app/tasks">
          <Button
            variant="outline"
            className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
          >
            Cancel
          </Button>
        </Link>
      </div>

      <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
        <CardContent className="p-2 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
            {error && (
              <div className="bg-rose-100/50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-200 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                Title <span className="text-rose-500">*</span>
              </label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                required
                className="bg-white/50 dark:bg-white/5 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                Description
              </label>
              <Textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Add some details about this task..."
                rows={3}
                className="bg-white/50 dark:bg-white/5 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20 px-3 py-2"
              />
            </div>

            <div>
              <label
                htmlFor="dueDate"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                Due Date
              </label>
              <Input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="bg-white/50 dark:bg-white/5 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1">
                Priority
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPriority('low')}
                  className={getPriorityClasses('low')}
                >
                  Low
                </button>
                <button
                  type="button"
                  onClick={() => setPriority('medium')}
                  className={getPriorityClasses('medium')}
                >
                  Medium
                </button>
                <button
                  type="button"
                  onClick={() => setPriority('high')}
                  className={getPriorityClasses('high')}
                >
                  High
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="tags"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                Tags
              </label>
              <Input
                id="tags"
                type="text"
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="work, personal, urgent (comma separated)"
                className="bg-white/50 dark:bg-white/5 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
              />
              <p className="mt-1 text-sm text-teal-600/70 dark:text-teal-200/70">
                Separate tags with commas
              </p>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Link href="/app/tasks">
                <Button
                  type="button"
                  variant="outline"
                  className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
                >
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
              >
                {isSubmitting ? 'Creating...' : 'Create Task'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
