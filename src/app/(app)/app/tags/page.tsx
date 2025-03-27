'use client';

import { collection, getDocs, query, updateDoc } from 'firebase/firestore';
import { Pencil, Trash2 } from 'lucide-react';

import { useEffect, useState, useCallback } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';

interface Tag {
  name: string;
  count: number;
  usedIn: {
    journal: number;
    tasks: number;
  };
}

interface JournalEntry {
  id: string;
  tags?: string[];
  content?: string;
  title?: string;
  [key: string]: string | string[] | undefined;
}

interface TaskItem {
  id: string;
  tags?: string[];
  title?: string;
  description?: string;
  [key: string]: string | string[] | undefined;
}

export default function TagsPage() {
  const [user] = useAuthState(auth);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTag, setEditingTag] = useState<{ original: string; new: string } | null>(null);
  const [newTagName, setNewTagName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  const fetchTags = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Get all journal entries
      const journalQuery = query(collection(db, 'users', user.uid, 'journal'));
      const journalSnapshot = await getDocs(journalQuery);
      const journalEntries = journalSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as JournalEntry[];

      // Get all tasks
      const tasksQuery = query(collection(db, 'users', user.uid, 'tasks'));
      const tasksSnapshot = await getDocs(tasksQuery);
      const tasks = tasksSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as TaskItem[];

      // Extract tags and count occurrences
      const tagsMap: Record<string, Tag> = {};

      // Process journal tags
      journalEntries.forEach(entry => {
        if (entry.tags && Array.isArray(entry.tags)) {
          entry.tags.forEach((tag: string) => {
            if (!tagsMap[tag]) {
              tagsMap[tag] = {
                name: tag,
                count: 0,
                usedIn: { journal: 0, tasks: 0 },
              };
            }
            tagsMap[tag].count++;
            tagsMap[tag].usedIn.journal++;
          });
        }
      });

      // Process task tags
      tasks.forEach(task => {
        if (task.tags && Array.isArray(task.tags)) {
          task.tags.forEach((tag: string) => {
            if (!tagsMap[tag]) {
              tagsMap[tag] = {
                name: tag,
                count: 0,
                usedIn: { journal: 0, tasks: 0 },
              };
            }
            tagsMap[tag].count++;
            tagsMap[tag].usedIn.tasks++;
          });
        }
      });

      const tagList = Object.values(tagsMap).sort((a, b) => b.count - a.count);
      setTags(tagList);
    } catch (error) {
      console.error('Error fetching tags:', error);
      setError(t('errors.fetchFailed'));
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  useEffect(() => {
    if (user) {
      fetchTags();
    }
  }, [user, fetchTags]);

  const startRenameTag = (tagName: string) => {
    setEditingTag({ original: tagName, new: tagName });
  };

  const cancelRenameTag = () => {
    setEditingTag(null);
  };

  const saveRenameTag = async () => {
    if (!user || !editingTag || editingTag.original === editingTag.new || !editingTag.new.trim()) {
      setEditingTag(null);
      return;
    }

    try {
      setIsCreating(true);

      // Get all documents with the tag and update them
      // Journal entries
      const journalQuery = query(collection(db, 'users', user.uid, 'journal'));
      const journalSnapshot = await getDocs(journalQuery);

      // Update journal entries
      const journalPromises = journalSnapshot.docs
        .filter(doc => {
          const data = doc.data();
          return data.tags && Array.isArray(data.tags) && data.tags.includes(editingTag.original);
        })
        .map(doc => {
          const data = doc.data();
          const updatedTags = data.tags.map((tag: string) =>
            tag === editingTag.original ? editingTag.new : tag
          );

          return updateDoc(doc.ref, { tags: updatedTags });
        });

      // Tasks
      const tasksQuery = query(collection(db, 'users', user.uid, 'tasks'));
      const tasksSnapshot = await getDocs(tasksQuery);

      // Update tasks
      const tasksPromises = tasksSnapshot.docs
        .filter(doc => {
          const data = doc.data();
          return data.tags && Array.isArray(data.tags) && data.tags.includes(editingTag.original);
        })
        .map(doc => {
          const data = doc.data();
          const updatedTags = data.tags.map((tag: string) =>
            tag === editingTag.original ? editingTag.new : tag
          );

          return updateDoc(doc.ref, { tags: updatedTags });
        });

      // Wait for all updates to complete
      await Promise.all([...journalPromises, ...tasksPromises]);

      // Update local state
      setTags(prevTags => {
        const newTags = [...prevTags];
        const existingTargetTagIndex = newTags.findIndex(t => t.name === editingTag.new);
        const sourceTagIndex = newTags.findIndex(t => t.name === editingTag.original);

        if (existingTargetTagIndex !== -1) {
          // Merge the tags if the target tag already exists
          newTags[existingTargetTagIndex].count += newTags[sourceTagIndex].count;
          newTags[existingTargetTagIndex].usedIn.journal += newTags[sourceTagIndex].usedIn.journal;
          newTags[existingTargetTagIndex].usedIn.tasks += newTags[sourceTagIndex].usedIn.tasks;
          newTags.splice(sourceTagIndex, 1);
        } else {
          // Just rename the tag
          newTags[sourceTagIndex].name = editingTag.new;
        }

        return newTags.sort((a, b) => b.count - a.count);
      });

      setEditingTag(null);
      setIsCreating(false);
    } catch (error) {
      console.error('Error renaming tag:', error);
      setIsCreating(false);
    }
  };

  const createNewTag = async () => {
    if (!user || !newTagName.trim()) {
      return;
    }

    const trimmedTagName = newTagName.trim();

    // Check if tag already exists
    if (tags.some(tag => tag.name.toLowerCase() === trimmedTagName.toLowerCase())) {
      setError('This tag already exists');
      return;
    }

    try {
      setIsCreating(true);
      setError('');

      // Add the new tag to the state
      setTags(prevTags => [
        ...prevTags,
        {
          name: trimmedTagName,
          count: 0,
          usedIn: {
            journal: 0,
            tasks: 0,
          },
        },
      ]);

      setNewTagName('');
      setIsCreating(false);
    } catch (error) {
      console.error('Error creating tag:', error);
      setError('Failed to create tag. Please try again.');
      setIsCreating(false);
    }
  };

  const deleteTag = async (tagName: string) => {
    if (!user || !window.confirm(t('app.tags.deleteConfirm'))) {
      return;
    }

    try {
      setIsCreating(true);

      // Get all documents with the tag and update them
      // Journal entries
      const journalQuery = query(collection(db, 'users', user.uid, 'journal'));
      const journalSnapshot = await getDocs(journalQuery);

      // Update journal entries
      const journalPromises = journalSnapshot.docs
        .filter(doc => {
          const data = doc.data();
          return data.tags && Array.isArray(data.tags) && data.tags.includes(tagName);
        })
        .map(doc => {
          const data = doc.data();
          const updatedTags = data.tags.filter((tag: string) => tag !== tagName);
          return updateDoc(doc.ref, { tags: updatedTags });
        });

      // Tasks
      const tasksQuery = query(collection(db, 'users', user.uid, 'tasks'));
      const tasksSnapshot = await getDocs(tasksQuery);

      // Update tasks
      const tasksPromises = tasksSnapshot.docs
        .filter(doc => {
          const data = doc.data();
          return data.tags && Array.isArray(data.tags) && data.tags.includes(tagName);
        })
        .map(doc => {
          const data = doc.data();
          const updatedTags = data.tags.filter((tag: string) => tag !== tagName);
          return updateDoc(doc.ref, { tags: updatedTags });
        });

      // Wait for all updates to complete
      await Promise.all([...journalPromises, ...tasksPromises]);

      // Update local state
      setTags(prevTags => prevTags.filter(t => t.name !== tagName));
    } catch (error) {
      console.error('Error deleting tag:', error);
      alert(t('app.tags.deleteError'));
    } finally {
      setIsCreating(false);
    }
  };

  const filteredTags = tags.filter(tag =>
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-600/70 dark:text-teal-200/70">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-200 to-amber-200 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
          {t('app.tags.title')}
        </h1>
        <Button
          variant="primary"
          className="flex items-center gap-2 bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
          onClick={() => setIsCreating(true)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t('app.tags.newTag')}
        </Button>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 max-w-md">
            <Input
              type="text"
              placeholder={t('app.tags.search.placeholder')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white/80 dark:bg-white/10 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
            />
          </div>
        </div>

        {isCreating && (
          <Card className="bg-white/80 dark:bg-white/10 border-teal-200/50 dark:border-teal-200/10">
            <CardHeader>
              <CardTitle className="text-teal-700 dark:text-teal-200">
                {t('app.tags.newTag')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder={t('app.tags.newTagPlaceholder')}
                  value={newTagName}
                  onChange={e => setNewTagName(e.target.value)}
                  className="flex-1 bg-white/80 dark:bg-white/10 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
                />
                <Button
                  onClick={createNewTag}
                  disabled={!newTagName.trim()}
                  className="bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
                >
                  {t('app.tags.create')}
                </Button>
                <Button
                  variant="text"
                  onClick={() => setIsCreating(false)}
                  className="text-teal-700 dark:text-teal-200 hover:text-teal-800 dark:hover:text-teal-100"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-200 p-4 rounded-lg">
            {error}
          </div>
        )}

        {filteredTags.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">{t('app.tags.search.noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTags.map(tag => (
              <Card key={tag.name} className="mb-4">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{tag.name}</span>
                    <div className="flex items-center gap-2">
                      {editingTag?.original === tag.name ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={newTagName}
                            onChange={e => setNewTagName(e.target.value)}
                            className="w-32"
                            placeholder={t('app.tags.newName')}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={saveRenameTag}
                            disabled={!newTagName || newTagName === tag.name}
                          >
                            {t('app.tags.save')}
                          </Button>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={cancelRenameTag}
                            className="text-gray-500 hover:text-red-500"
                          >
                            {t('app.tags.cancel')}
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="text"
                            size="sm"
                            onClick={() => startRenameTag(tag.name)}
                            className="text-gray-500 hover:text-blue-500"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={() => deleteTag(tag.name)}
                            className="text-gray-500 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">
                    <div>
                      <span className="font-medium">{tag.count}</span> {t('app.tags.totalUses')}
                    </div>
                    <div>
                      <span className="font-medium">{tag.usedIn.journal}</span>{' '}
                      {t('app.tags.inJournal')}
                    </div>
                    <div>
                      <span className="font-medium">{tag.usedIn.tasks}</span>{' '}
                      {t('app.tags.inTasks')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
