import { collection, getDocs, query } from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import { auth, db } from '@/lib/firebase';
import { JournalEntry } from '@/models/journal';
import { Tag } from '@/models/tag';
import { TaskItem } from '@/models/task';

interface TagWithUsage extends Tag {
  count: number;
  usedIn: {
    journal: number;
    tasks: number;
  };
}

class TagStore {
  tags: TagWithUsage[] = [];
  loading = false;
  error = '';

  constructor() {
    makeAutoObservable(this);
  }

  setLoading(loading: boolean) {
    this.loading = loading;
  }

  setError(error: string) {
    this.error = error;
  }

  setTags(tags: TagWithUsage[]) {
    this.tags = tags;
  }

  async fetchTags() {
    const user = auth.currentUser;
    if (!user) return;

    try {
      this.setLoading(true);
      this.setError('');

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
      const tagsMap: Record<string, TagWithUsage> = {};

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

      runInAction(() => {
        this.setTags(tagList);
        this.setLoading(false);
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching tags:', error);
        this.setError('Failed to fetch tags');
        this.setLoading(false);
      });
    }
  }

  getAvailableTagSuggestions(currentTags: string): Tag[] {
    // Get the current tag being typed (last word after comma)
    const currentTagInput = currentTags.split(',').pop()?.trim() || '';
    const existingTags = currentTags
      .split(',')
      .map(tag => tag.trim())
      .filter(Boolean);

    // Filter tags based on current input
    return this.tags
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
  }
}

const tagStore = new TagStore();
export default tagStore;
