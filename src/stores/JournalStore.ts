import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import { auth, db } from '@/lib/firebase';
import { JournalEntry } from '@/models/journal';

class JournalStore {
  entries: JournalEntry[] = [];
  currentEntry: JournalEntry | null = null;
  loading = false;
  error = '';
  sortOrder: 'desc' | 'asc' = 'desc';
  uniqueTags: string[] = [];
  uniqueMoods: string[] = [];

  constructor() {
    makeAutoObservable(this);

    // Bind methods to ensure correct 'this' context
    this.fetchEntries = this.fetchEntries.bind(this);
    this.fetchEntry = this.fetchEntry.bind(this);
    this.addEntry = this.addEntry.bind(this);
    this.deleteEntry = this.deleteEntry.bind(this);
  }

  setLoading(loading: boolean) {
    this.loading = loading;
  }

  setError(error: string) {
    this.error = error;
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
      const fetchedEntries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as JournalEntry[];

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
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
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

  async addEntry(title: string, content: string, mood: string, tags: string) {
    const user = auth.currentUser;
    if (!user) {
      this.setError('You must be logged in to create a journal entry');
      return null;
    }

    if (!content.trim()) {
      this.setError('Journal content is required');
      return null;
    }

    try {
      this.setLoading(true);
      this.setError('');

      const entryData = {
        title: title.trim() || `Journal Entry - ${new Date().toLocaleDateString()}`,
        content: content.trim(),
        mood: mood || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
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
      await deleteDoc(entryRef);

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
        this.setLoading(false);
      });
      return false;
    }
  }
}

const journalStore = new JournalStore();
export default journalStore;
