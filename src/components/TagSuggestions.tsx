import { collection, getDocs, query } from 'firebase/firestore';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { auth, db } from '@/lib/firebase';

interface Tag {
  name: string;
  count: number;
}

interface TagSuggestionsProps {
  currentTags: string;
  onTagSelect: (tag: string) => void;
  onTagsLoaded?: (tags: Tag[]) => void;
  className?: string;
}

export function TagSuggestions({
  currentTags,
  onTagSelect,
  onTagsLoaded,
  className = '',
}: TagSuggestionsProps) {
  const [user] = useAuthState(auth);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTags = async () => {
      if (!user) return;

      try {
        setLoading(true);

        // Get all journal entries and tasks to analyze tags
        const [journalSnapshot, tasksSnapshot] = await Promise.all([
          getDocs(query(collection(db, 'users', user.uid, 'journal'))),
          getDocs(query(collection(db, 'users', user.uid, 'tasks'))),
        ]);

        const tagsMap: Record<string, number> = {};

        // Process journal entries
        journalSnapshot.docs.forEach(doc => {
          const data = doc.data();
          if (data.tags && Array.isArray(data.tags)) {
            data.tags.forEach((tag: string) => {
              tagsMap[tag] = (tagsMap[tag] || 0) + 1;
            });
          }
        });

        // Process tasks
        tasksSnapshot.docs.forEach(doc => {
          const data = doc.data();
          if (data.tags && Array.isArray(data.tags)) {
            data.tags.forEach((tag: string) => {
              tagsMap[tag] = (tagsMap[tag] || 0) + 1;
            });
          }
        });

        // Convert to array and sort by count
        const sortedTags = Object.entries(tagsMap)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count);

        setAllTags(sortedTags);
        onTagsLoaded?.(sortedTags);
      } catch (error) {
        console.error('Error fetching tags:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTags();
  }, [user, onTagsLoaded]);

  if (loading) return null;

  // Get the current tag being typed (last word after comma)
  const currentTagInput = currentTags.split(',').pop()?.trim() || '';
  const existingTags = currentTags
    .split(',')
    .map(tag => tag.trim())
    .filter(Boolean);

  // Filter tags based on current input
  const suggestedTags = allTags
    .filter(tag => {
      // Don't suggest tags that are already selected
      if (existingTags.includes(tag.name)) {
        return false;
      }

      // If no input, show all tags
      if (!currentTagInput) {
        return true;
      }

      // Filter by input
      return tag.name.toLowerCase().includes(currentTagInput.toLowerCase());
    })
    .slice(0, 3);

  if (suggestedTags.length === 0) return null;

  return (
    <div className={`flex flex-wrap gap-2 mt-2 ${className}`}>
      {suggestedTags.map(tag => (
        <button
          key={tag.name}
          onClick={() => onTagSelect(tag.name)}
          className="px-2 py-1 text-xs rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors"
        >
          {tag.name}
        </button>
      ))}
    </div>
  );
}
