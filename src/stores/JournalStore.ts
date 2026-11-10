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

import i18n from '@/i18n/config';
import { auth, db } from '@/lib/firebase';
import { showError, showSuccess } from '@/lib/toast';
import { JournalEntry } from '@/models/journal';
import { formatDate } from '@/utils/formatDate';
import { formatLocalDateKey } from '@/utils/journalUtils';
import { hasReachedJournalLimit } from '@/utils/subscriptionLimits';

import ErrorStore from './ErrorStore';
import UserStore from './UserStore';

class JournalStore {
  entries: JournalEntry[] = [];
  currentEntry: JournalEntry | null = null;
  loading = false;
  /** True after the first successful fetchEntries() for the signed-in user. */
  hasLoaded = false;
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
        this.hasLoaded = true;
        this.setLoading(false);
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching journal entries:', error);
        this.setError(i18n.t('app.journal.errors.loadFailed'));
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
          this.setError(i18n.t('app.journal.errors.notFound'));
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
        this.setError(i18n.t('app.journal.errors.loadFailed'));
        this.setLoading(false);
      });
    }
  }

  async addEntry(title: string, content: string, mood: string, tags: string, entryDate?: Date) {
    const user = auth.currentUser;
    if (!user) {
      this.setError(i18n.t('app.journal.errors.mustBeLoggedIn'));
      return null;
    }

    if (!content.trim()) {
      this.setError(i18n.t('app.journal.new.errors.contentRequired'));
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
        title: title.trim() || formatDate(entryDate || new Date(), i18n.language),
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
        this.setError(i18n.t('app.journal.new.errors.saveError'));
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
      this.setError(i18n.t('app.journal.errors.mustBeLoggedIn'));
      return false;
    }

    try {
      this.setLoading(true);
      const entryRef = doc(db, 'users', user.uid, 'journal', entryId);

      // Get the entry data to retrieve the title before deleting
      const entrySnap = await getDoc(entryRef);
      const entryData = entrySnap.data();
      const entryTitle = entryData?.title || i18n.t('app.journal.entry.untitled');

      // Delete the entry
      await deleteDoc(entryRef);

      // Show success notification
      showSuccess(i18n.t('app.journal.toasts.deleted', { title: entryTitle }));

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
        this.setError(i18n.t('app.journal.entry.deleteError'));
        showError(i18n.t('app.journal.entry.deleteError'));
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

  get hasActiveFilters() {
    return Boolean(this.selectedTag || this.selectedMood || this.selectedDate);
  }

  clearFilters() {
    this.selectedTag = null;
    this.selectedMood = null;
    this.selectedDate = null;
  }

  /**
   * Entries matching the search/filters, ordered by createdAt in `sortOrder`.
   * Sorting here (not only in the Firestore query) makes "Oldest first" reorder
   * both the day groups and the entries inside each day without a refetch.
   */
  getFilteredEntries() {
    const direction = this.sortOrder === 'asc' ? 1 : -1;
    const filtered = this.entries.filter(entry => {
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
        matchesDate = formatLocalDateKey(entry.createdAt) === formatLocalDateKey(this.selectedDate);
      }

      return matchesSearch && matchesTag && matchesMood && matchesDate;
    });
    return filtered.sort(
      (a, b) => (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * direction
    );
  }
}

const journalStore = new JournalStore();
export default journalStore;
