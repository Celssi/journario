import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
} from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import { auth, db } from '@/lib/firebase';
import { showError, showSuccess } from '@/lib/toast';
import { JournalEntry } from '@/models/journal';
import { hasReachedJournalLimit } from '@/utils/subscriptionLimits';

import ErrorStore from './ErrorStore';
import UserStore from './UserStore';

class JournalStore {
  entries: JournalEntry[] = [];
  currentEntry: JournalEntry | null = null;
  loading = false;
  error = '';
  sortOrder: 'desc' | 'asc' = 'desc';
  uniqueTags: string[] = [];
  uniqueMoods: string[] = [];
  selectedTag: string | null = null;
  selectedMood: string | null = null;
  selectedDate: Date | null = null;
  searchQuery: string = '';

  constructor() {
    makeAutoObservable(this);

    // Bind methods to ensure correct 'this' context
    this.fetchEntries = this.fetchEntries.bind(this);
    this.fetchEntry = this.fetchEntry.bind(this);
    this.addEntry = this.addEntry.bind(this);
    this.deleteEntry = this.deleteEntry.bind(this);
    this.getFilteredEntries = this.getFilteredEntries.bind(this);
    this.setSelectedDate = this.setSelectedDate.bind(this);
  }

  setLoading(loading: boolean) {
    this.loading = loading;
  }

  setError(error: string) {
    this.error = error;
    // Also add to ErrorStore
    if (error) {
      ErrorStore.addError(error, 'JournalStore', 'error');
    }
  }

  setSortOrder(order: 'desc' | 'asc') {
    this.sortOrder = order;
  }

  setEntries(entries: JournalEntry[]) {
    this.entries = entries;
    this.extractUniqueTags();
    this.extractUniqueMoods();
  }

  setCurrentEntry(entry: JournalEntry | null) {
    this.currentEntry = entry;
  }

  extractUniqueTags() {
    const allTags = this.entries.flatMap(entry => entry.tags || []);
    this.uniqueTags = [...new Set(allTags)];
  }

  extractUniqueMoods() {
    const allMoods = this.entries
      .map(entry => entry.mood)
      .filter((mood): mood is string => Boolean(mood));
    this.uniqueMoods = [...new Set(allMoods)];
  }

  async fetchEntries() {
    const user = auth.currentUser;
    if (!user) return;

    try {
      this.setLoading(true);
      this.setError('');

      const journalQuery = query(
        collection(db, 'users', user.uid, 'journal'),
        orderBy('createdAt', this.sortOrder)
      );

      const snapshot = await getDocs(journalQuery);
      const fetchedEntries = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt:
            data.createdAt instanceof Date
              ? data.createdAt
              : data.createdAt?.toDate?.()
                ? data.createdAt.toDate()
                : new Date(),
          updatedAt:
            data.updatedAt instanceof Date
              ? data.updatedAt
              : data.updatedAt?.toDate?.()
                ? data.updatedAt.toDate()
                : new Date(),
        };
      }) as JournalEntry[];

      runInAction(() => {
        this.setEntries(fetchedEntries);
        this.setLoading(false);
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching journal entries:', error);
        this.setError('Failed to load journal entries');
        this.setLoading(false);
      });
    }
  }

  async fetchEntry(id: string) {
    const user = auth.currentUser;
    if (!user || !id) return;

    try {
      this.setLoading(true);
      this.setError('');

      const entryRef = doc(db, 'users', user.uid, 'journal', id);
      const entrySnap = await getDoc(entryRef);

      if (!entrySnap.exists()) {
        runInAction(() => {
          this.setError('Journal entry not found');
          this.setLoading(false);
        });
        return;
      }

      const data = entrySnap.data();
      const entry = {
        id: entrySnap.id,
        title: data.title,
        content: data.content,
        mood: data.mood,
        tags: data.tags,
        createdAt:
          data.createdAt instanceof Date
            ? data.createdAt
            : data.createdAt?.toDate?.()
              ? data.createdAt.toDate()
              : new Date(),
        updatedAt:
          data.updatedAt instanceof Date
            ? data.updatedAt
            : data.updatedAt?.toDate?.()
              ? data.updatedAt.toDate()
              : new Date(),
      } as JournalEntry;

      runInAction(() => {
        this.setCurrentEntry(entry);
        this.setLoading(false);
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching journal entry:', error);
        this.setError('Failed to load journal entry');
        this.setLoading(false);
      });
    }
  }

  async addEntry(title: string, content: string, mood: string, tags: string, entryDate?: Date) {
    const user = auth.currentUser;
    if (!user) {
      this.setError('You must be logged in to create a journal entry');
      return null;
    }

    if (!content.trim()) {
      this.setError('Journal content is required');
      return null;
    }

    // Check for free tier limits
    if (hasReachedJournalLimit(this.entries.length, UserStore.currentUser?.isPremium)) {
      return 'limit-reached';
    }

    try {
      this.setLoading(true);
      this.setError('');

      const entryData = {
        title: title.trim() || `Journal Entry - ${(entryDate || new Date()).toLocaleDateString()}`,
        content: content.trim(),
        mood: mood || null,
        createdAt: entryDate || new Date(),
        updatedAt: new Date(),
        tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
      };

      const docRef = await addDoc(collection(db, 'users', user.uid, 'journal'), entryData);

      // Refresh entries
      await this.fetchEntries();
      return docRef.id;
    } catch (error) {
      runInAction(() => {
        console.error('Error adding journal entry:', error);
        this.setError('Failed to save journal entry');
      });
      return null;
    } finally {
      runInAction(() => {
        this.setLoading(false);
      });
    }
  }

  async deleteEntry(entryId: string) {
    const user = auth.currentUser;
    if (!user) {
      this.setError('You must be logged in to delete a journal entry');
      return false;
    }

    try {
      this.setLoading(true);
      const entryRef = doc(db, 'users', user.uid, 'journal', entryId);

      // Get the entry data to retrieve the title before deleting
      const entrySnap = await getDoc(entryRef);
      const entryData = entrySnap.data();
      const entryTitle = entryData?.title || 'Journal entry';

      // Delete the entry
      await deleteDoc(entryRef);

      // Show success notification
      showSuccess(`Journal entry "${entryTitle}" deleted successfully!`);

      runInAction(() => {
        this.entries = this.entries.filter(entry => entry.id !== entryId);
        this.extractUniqueTags();
        this.extractUniqueMoods();
        this.setLoading(false);
      });
      return true;
    } catch (error) {
      runInAction(() => {
        console.error('Error deleting journal entry:', error);
        this.setError('Failed to delete journal entry');
        showError('Failed to delete journal entry');
        this.setLoading(false);
      });
      return false;
    }
  }

  setSelectedTag(tag: string | null) {
    this.selectedTag = tag;
  }

  setSelectedMood(mood: string | null) {
    this.selectedMood = mood;
  }

  setSelectedDate(date: Date | null) {
    this.selectedDate = date;
  }

  setSearchQuery(query: string) {
    this.searchQuery = query;
  }

  getFilteredEntries() {
    return this.entries.filter(entry => {
      let matchesSearch = true;
      let matchesTag = true;
      let matchesMood = true;
      let matchesDate = true;

      if (this.searchQuery) {
        matchesSearch =
          entry.title?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          entry.content.toLowerCase().includes(this.searchQuery.toLowerCase());
      }

      if (this.selectedTag) {
        matchesTag = entry.tags?.includes(this.selectedTag) || false;
      }

      if (this.selectedMood) {
        matchesMood = entry.mood === this.selectedMood;
      }

      if (this.selectedDate) {
        const entryDate = new Date(entry.createdAt.toISOString().split('T')[0]);
        const selectedDate = new Date(this.selectedDate.toISOString().split('T')[0]);
        matchesDate = entryDate.getTime() === selectedDate.getTime();
      }

      return matchesSearch && matchesTag && matchesMood && matchesDate;
    });
  }
}

const journalStore = new JournalStore();
export default journalStore;
