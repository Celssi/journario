'use client';

import { collection, getDocs, query, updateDoc } from 'firebase/firestore';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { auth, db } from '@/lib/firebase';

interface Tag {
  name: string;
  count: number;
  usedIn: {
    journal: number;
    todos: number;
  };
}

interface JournalEntry {
  id: string;
  tags?: string[];
  [key: string]: any;
}

interface TodoItem {
  id: string;
  tags?: string[];
  [key: string]: any;
}

export default function TagsPage() {
  const [user] = useAuthState(auth);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTag, setEditingTag] = useState<{ original: string; new: string } | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTags();
  }, [user]);

  const fetchTags = async () => {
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

      // Get all todos
      const todosQuery = query(collection(db, 'users', user.uid, 'todos'));
      const todosSnapshot = await getDocs(todosQuery);
      const todos = todosSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as TodoItem[];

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
                usedIn: { journal: 0, todos: 0 },
              };
            }
            tagsMap[tag].count++;
            tagsMap[tag].usedIn.journal++;
          });
        }
      });

      // Process todo tags
      todos.forEach(todo => {
        if (todo.tags && Array.isArray(todo.tags)) {
          todo.tags.forEach((tag: string) => {
            if (!tagsMap[tag]) {
              tagsMap[tag] = {
                name: tag,
                count: 0,
                usedIn: { journal: 0, todos: 0 },
              };
            }
            tagsMap[tag].count++;
            tagsMap[tag].usedIn.todos++;
          });
        }
      });

      const tagList = Object.values(tagsMap).sort((a, b) => b.count - a.count);
      setTags(tagList);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tags:', error);
      setLoading(false);
    }
  };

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
      setIsRenaming(true);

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

      // Todos
      const todosQuery = query(collection(db, 'users', user.uid, 'todos'));
      const todosSnapshot = await getDocs(todosQuery);

      // Update todos
      const todosPromises = todosSnapshot.docs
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
      await Promise.all([...journalPromises, ...todosPromises]);

      // Update local state
      setTags(prevTags => {
        const newTags = [...prevTags];
        const existingTargetTagIndex = newTags.findIndex(t => t.name === editingTag.new);
        const sourceTagIndex = newTags.findIndex(t => t.name === editingTag.original);

        if (existingTargetTagIndex !== -1) {
          // Merge the tags if the target tag already exists
          newTags[existingTargetTagIndex].count += newTags[sourceTagIndex].count;
          newTags[existingTargetTagIndex].usedIn.journal += newTags[sourceTagIndex].usedIn.journal;
          newTags[existingTargetTagIndex].usedIn.todos += newTags[sourceTagIndex].usedIn.todos;
          newTags.splice(sourceTagIndex, 1);
        } else {
          // Just rename the tag
          newTags[sourceTagIndex].name = editingTag.new;
        }

        return newTags.sort((a, b) => b.count - a.count);
      });

      setEditingTag(null);
      setIsRenaming(false);
    } catch (error) {
      console.error('Error renaming tag:', error);
      setIsRenaming(false);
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
            todos: 0,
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

  const filteredTags = tags.filter(tag =>
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading && !tags.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-400 dark:border-indigo-300 mx-auto"></div>
          <p className="mt-4 text-indigo-600/70 dark:text-indigo-200/70">Loading tags...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-200 to-violet-200 dark:from-indigo-300 dark:to-violet-300 bg-clip-text text-transparent">
          Tags
        </h1>
      </div>

      <div className="space-y-4">
        <p className="text-indigo-600/70 dark:text-indigo-200/70 text-sm">
          Tags help you organize your journal entries and tasks. You can create new tags or rename
          existing ones to keep your organization consistent.
        </p>

        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-800/10 shadow-lg shadow-indigo-100/50 dark:shadow-indigo-900/30 rounded-2xl border-none">
          <CardHeader>
            <CardTitle className="text-indigo-700 dark:text-indigo-200 text-lg">
              Create New Tag
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {error && (
                <div className="bg-indigo-100/50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-200 p-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Enter new tag name..."
                  value={newTagName}
                  onChange={e => {
                    setNewTagName(e.target.value);
                    setError('');
                  }}
                  className="flex-1 bg-white/50 dark:bg-white/5 border-indigo-200/50 dark:border-indigo-200/10 focus:border-indigo-300 dark:focus:border-indigo-300/20"
                />
                <Button
                  onClick={createNewTag}
                  disabled={isCreating || !newTagName.trim()}
                  className="bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-200/10 dark:hover:bg-indigo-200/20 text-indigo-700 dark:text-indigo-200"
                >
                  {isCreating ? 'Creating...' : 'Create Tag'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Input
          type="text"
          placeholder="Search tags..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="mb-4 max-w-md bg-white/50 dark:bg-white/5 border-indigo-200/50 dark:border-indigo-200/10 focus:border-indigo-300 dark:focus:border-indigo-300/20"
        />

        {filteredTags.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTags.map(tag => (
              <Card
                key={tag.name}
                className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-800/10 shadow-lg shadow-indigo-100/50 dark:shadow-indigo-900/30 hover:shadow-xl hover:shadow-indigo-100/60 dark:hover:shadow-indigo-900/40 transition-all duration-300 rounded-2xl border-none"
              >
                <CardContent className="p-4">
                  {editingTag?.original === tag.name ? (
                    <div className="space-y-4">
                      <Input
                        type="text"
                        value={editingTag.new}
                        onChange={e => setEditingTag({ ...editingTag, new: e.target.value })}
                        className="bg-white/50 dark:bg-white/5 border-indigo-200/50 dark:border-indigo-200/10 focus:border-indigo-300 dark:focus:border-indigo-300/20"
                        placeholder="New tag name"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={saveRenameTag}
                          disabled={isRenaming}
                          className="bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-200/10 dark:hover:bg-indigo-200/20 text-indigo-700 dark:text-indigo-200"
                        >
                          Save
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={cancelRenameTag}
                          disabled={isRenaming}
                          className="border-indigo-200 hover:border-indigo-300 text-indigo-700 dark:text-indigo-200"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center">
                          <span className="text-lg font-medium text-indigo-700 dark:text-indigo-200">
                            {tag.name}
                          </span>
                          <span className="ml-2 bg-indigo-200/50 dark:bg-indigo-200/10 text-indigo-700 dark:text-indigo-200 px-2 py-0.5 rounded-full text-xs">
                            {tag.count}
                          </span>
                        </div>
                        <div className="text-xs text-indigo-600/70 dark:text-indigo-200/70 mt-1">
                          Used in:
                          {tag.usedIn.journal > 0 && (
                            <span className="ml-1">
                              {tag.usedIn.journal} journal{' '}
                              {tag.usedIn.journal === 1 ? 'entry' : 'entries'}
                            </span>
                          )}
                          {tag.usedIn.journal > 0 && tag.usedIn.todos > 0 && <span>, </span>}
                          {tag.usedIn.todos > 0 && (
                            <span>
                              {tag.usedIn.todos} {tag.usedIn.todos === 1 ? 'todo' : 'todos'}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startRenameTag(tag.name)}
                        disabled={!!editingTag}
                        className="border-indigo-200 hover:border-indigo-300 text-indigo-700 dark:text-indigo-200"
                      >
                        Rename
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-indigo-600/70 dark:text-indigo-200/70">No tags found</p>
          </div>
        )}
      </div>
    </div>
  );
}
