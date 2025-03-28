'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ArrowLeft } from 'lucide-react';

import { FormEvent, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { auth, db } from '@/lib/firebase';

type Priority = 'low' | 'medium' | 'high';

export default function EditTaskPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState('');

  useEffect(() => {
    const fetchTask = async () => {
      if (!user || !params?.id) return;

      try {
        setLoading(true);
        setError('');

        const taskRef = doc(db, 'users', user.uid, 'tasks', params.id as string);
        const taskSnap = await getDoc(taskRef);

        if (!taskSnap.exists()) {
          setError('Task not found');
          setLoading(false);
          return;
        }

        const data = taskSnap.data();
        setTitle(data.title);
        setDescription(data.description || '');
        setDueDate(data.dueDate ? new Date(data.dueDate.toDate()).toISOString().split('T')[0] : '');
        setPriority(data.priority || 'medium');
        setTags(data.tags?.join(', ') || '');
      } catch (error) {
        console.error('Error fetching task:', error);
        setError('Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [user, params?.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !params?.id) {
      setError('You must be logged in to edit a task');
      return;
    }

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const taskRef = doc(db, 'users', user.uid, 'tasks', params.id as string);
      await updateDoc(taskRef, {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
        dueDate: dueDate ? new Date(dueDate) : null,
        updatedAt: new Date(),
      });

      router.push('/app/tasks');
    } catch (error) {
      console.error('Error updating task:', error);
      setError('Failed to update task. Please try again.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] max-w-3xl mx-auto">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-600/70 dark:text-teal-200/70">Loading task...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <div className="flex items-center justify-between">
          <Link href="/app/tasks">
            <Button
              variant="outline"
              className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tasks
            </Button>
          </Link>
        </div>

        <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 rounded-2xl border-none">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-teal-600/70 dark:text-teal-200/70">{error}</p>
              <Link href="/app/tasks">
                <Button
                  variant="text"
                  className="mt-4 text-teal-700 dark:text-teal-200 hover:text-teal-800 dark:hover:text-teal-100"
                >
                  Return to Tasks
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/app/tasks">
          <Button
            variant="outline"
            className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tasks
          </Button>
        </Link>
      </div>

      <Card className="bg-gradient-to-br from-teal-50 to-teal-100/80 dark:from-teal-900/40 dark:to-teal-800/30 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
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
                className="bg-white/50 dark:bg-white/5 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1">
                Priority
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPriority('low')}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    priority === 'low'
                      ? 'bg-emerald-100/50 text-emerald-700 dark:bg-emerald-200/10 dark:text-emerald-200 ring-2 ring-emerald-300 dark:ring-emerald-300/20'
                      : 'bg-white/50 dark:bg-white/5 text-emerald-600/70 dark:text-emerald-200/70 hover:bg-emerald-100/50 dark:hover:bg-emerald-200/10'
                  }`}
                >
                  Low
                </button>
                <button
                  type="button"
                  onClick={() => setPriority('medium')}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    priority === 'medium'
                      ? 'bg-amber-100/50 text-amber-700 dark:bg-amber-200/10 dark:text-amber-200 ring-2 ring-amber-300 dark:ring-amber-300/20'
                      : 'bg-white/50 dark:bg-white/5 text-amber-600/70 dark:text-amber-200/70 hover:bg-amber-100/50 dark:hover:bg-amber-200/10'
                  }`}
                >
                  Medium
                </button>
                <button
                  type="button"
                  onClick={() => setPriority('high')}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    priority === 'high'
                      ? 'bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200 ring-2 ring-rose-300 dark:ring-rose-300/20'
                      : 'bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/10'
                  }`}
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
                disabled={saving}
                className="bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
