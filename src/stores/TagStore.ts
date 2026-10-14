import {
  type QueryDocumentSnapshot,
  addDoc,
  collection,
  deleteDoc,
  getDocs,
  query,
  updateDoc,
} from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import i18n from '@/i18n/config';
import { auth, db } from '@/lib/firebase';
import { showError, showSuccess } from '@/lib/toast';
import { JournalEntry } from '@/models/journal';
import { Task } from '@/models/task';
import { hasReachedTagLimit } from '@/utils/subscriptionLimits';
import { type TagColorId, replaceTagNames } from '@/utils/tagColors';

import UserStore from './UserStore';

export interface Tag {
  name: string;
  count: number;
  color?: string | null;
  usedIn: {
    journal: number;
    tasks: number;
  };
}

function buildRenameTagUpdates(docs: QueryDocumentSnapshot[], original: string, newName: string) {
  return docs.flatMap(doc => {
    const data = doc.data();
    if (!Array.isArray(data.tags) || !data.tags.includes(original)) {
      return [];
    }
    const updatedTags = replaceTagNames(data.tags, original, newName);
    return [updateDoc(doc.ref, { tags: updatedTags })];
  });
}

function buildRemoveTagUpdates(docs: QueryDocumentSnapshot[], tagName: string) {
  return docs.flatMap(doc => {
    const data = doc.data();
    if (!Array.isArray(data.tags) || !data.tags.includes(tagName)) {
      return [];
    }
    return [updateDoc(doc.ref, { tags: data.tags.filter((tag: string) => tag !== tagName) })];
  });
}

class TagStore {
  tags: Tag[] = [];
  loading = false;
  error = '';
  editingTag: { original: string; new: string } | null = null;
  isCreating = false;

  constructor() {
    makeAutoObservable(this);

    // Bind methods to ensure correct 'this' context
    this.fetchTags = this.fetchTags.bind(this);
    this.createTag = this.createTag.bind(this);
    this.renameTag = this.renameTag.bind(this);
    this.deleteTag = this.deleteTag.bind(this);
    this.startEditingTag = this.startEditingTag.bind(this);
    this.cancelEditingTag = this.cancelEditingTag.bind(this);
    this.updateEditingTagName = this.updateEditingTagName.bind(this);
    this.mergeTags = this.mergeTags.bind(this);
    this.setTagColor = this.setTagColor.bind(this);
  }

  setLoading(loading: boolean) {
    this.loading = loading;
  }

  setError(error: string) {
    this.error = error;
    // Also add to ErrorStore
    if (error) {
      showError(error);
    }
  }

  setTags(tags: Tag[]) {
    this.tags = tags;
  }

  setIsCreating(isCreating: boolean) {
    this.isCreating = isCreating;
  }

  startEditingTag(tagName: string) {
    this.editingTag = { original: tagName, new: tagName };
  }

  cancelEditingTag() {
    this.editingTag = null;
  }

  updateEditingTagName(newName: string) {
    if (this.editingTag) {
      this.editingTag.new = newName;
    }
  }

  async fetchTags() {
    const user = auth.currentUser;
    if (!user) return;

    try {
      runInAction(() => {
        this.setLoading(true);
        this.setError('');
      });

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
      const tasks = tasksSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.() || data.updatedAt,
          dueDate: data.dueDate?.toDate?.() || data.dueDate,
        };
      }) as Task[];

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

      // Merge with persisted tag presets (standalone tags created by user).
      // `color` is optional and additive — existing presets without it stay valid.
      const tagPresetsQuery = query(collection(db, 'users', user.uid, 'tagPresets'));
      const tagPresetsSnapshot = await getDocs(tagPresetsQuery);
      tagPresetsSnapshot.docs.forEach(presetDoc => {
        const presetName = presetDoc.data().name;
        const presetColor = presetDoc.data().color;
        if (!presetName) return;
        if (!tagsMap[presetName]) {
          tagsMap[presetName] = {
            name: presetName,
            count: 0,
            color: presetColor || null,
            usedIn: { journal: 0, tasks: 0 },
          };
        } else if (presetColor) {
          tagsMap[presetName].color = presetColor;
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
        this.setError(i18n.t('app.tags.errors.loadFailed'));
        this.setLoading(false);
      });
    }
  }

  async createTag(newTagName: string) {
    if (!newTagName.trim()) {
      return false;
    }

    const trimmedTagName = newTagName.trim();

    // Check if tag already exists
    if (this.tags.some(tag => tag.name.toLowerCase() === trimmedTagName.toLowerCase())) {
      runInAction(() => {
        this.setError(i18n.t('app.tags.error.tagExists'));
      });
      return false;
    }

    // Check for free tier limits
    if (hasReachedTagLimit(this.tags.length, UserStore.currentUser?.isPremium)) {
      runInAction(() => {
        this.setError(i18n.t('app.tags.errors.limitReached'));
      });
      return 'limit-reached';
    }

    try {
      runInAction(() => {
        this.setIsCreating(true);
        this.setError('');
      });

      const user = auth.currentUser;
      if (!user) {
        runInAction(() => this.setIsCreating(false));
        return false;
      }

      // Persist to Firestore - tags are stored as user-defined presets
      await addDoc(collection(db, 'users', user.uid, 'tagPresets'), {
        name: trimmedTagName,
        createdAt: new Date(),
        color: null,
      });

      // Add the new tag to the state
      const newTag: Tag = {
        name: trimmedTagName,
        count: 0,
        usedIn: {
          journal: 0,
          tasks: 0,
        },
      };

      runInAction(() => {
        this.tags.push(newTag);
        this.setIsCreating(false);
      });

      return true;
    } catch (error) {
      runInAction(() => {
        console.error('Error creating tag:', error);
        this.setError(i18n.t('app.tags.errors.createFailed'));
        this.setIsCreating(false);
      });
      return false;
    }
  }

  async renameTag() {
    const user = auth.currentUser;
    if (
      !user ||
      !this.editingTag ||
      this.editingTag.original === this.editingTag.new ||
      !this.editingTag.new.trim()
    ) {
      runInAction(() => {
        this.editingTag = null;
      });
      return false;
    }

    try {
      runInAction(() => {
        this.setIsCreating(true);
      });

      // Get all documents with the tag and update them
      // Journal entries
      const journalQuery = query(collection(db, 'users', user.uid, 'journal'));
      const journalSnapshot = await getDocs(journalQuery);

      // Update journal entries
      const journalPromises = buildRenameTagUpdates(
        journalSnapshot.docs,
        this.editingTag!.original,
        this.editingTag!.new
      );

      const tasksQuery = query(collection(db, 'users', user.uid, 'tasks'));
      const tasksSnapshot = await getDocs(tasksQuery);

      const tasksPromises = buildRenameTagUpdates(
        tasksSnapshot.docs,
        this.editingTag!.original,
        this.editingTag!.new
      );

      // Update tagPresets if this was a standalone tag
      const tagPresetsQuery = query(collection(db, 'users', user.uid, 'tagPresets'));
      const tagPresetsSnapshot = await getDocs(tagPresetsQuery);
      const presetToUpdate = tagPresetsSnapshot.docs.find(
        d => d.data().name === this.editingTag!.original
      );
      const presetUpdatePromise = presetToUpdate
        ? updateDoc(presetToUpdate.ref, { name: this.editingTag!.new })
        : Promise.resolve();

      // Wait for all updates to complete
      await Promise.all([...journalPromises, ...tasksPromises, presetUpdatePromise]);

      // Show success notification
      const originalTagName = this.editingTag.original;
      const newTagName = this.editingTag.new;
      showSuccess(i18n.t('app.tags.toasts.renamed', { from: originalTagName, to: newTagName }));

      // Update local state
      runInAction(() => {
        const sourceTagIndex = this.tags.findIndex(t => t.name === this.editingTag!.original);
        const existingTargetTagIndex = this.tags.findIndex(t => t.name === this.editingTag!.new);

        if (existingTargetTagIndex !== -1) {
          // Merge the tags if the target tag already exists
          this.tags[existingTargetTagIndex].count += this.tags[sourceTagIndex].count;
          this.tags[existingTargetTagIndex].usedIn.journal +=
            this.tags[sourceTagIndex].usedIn.journal;
          this.tags[existingTargetTagIndex].usedIn.tasks += this.tags[sourceTagIndex].usedIn.tasks;
          this.tags.splice(sourceTagIndex, 1);
        } else {
          // Just rename the tag
          this.tags[sourceTagIndex].name = this.editingTag!.new;
        }

        // Sort tags again
        this.tags.sort((a, b) => b.count - a.count);
        this.editingTag = null;
        this.setIsCreating(false);
      });

      return true;
    } catch (error) {
      runInAction(() => {
        console.error('Error renaming tag:', error);
        this.setError(i18n.t('app.tags.errors.renameFailed'));
        this.setIsCreating(false);
      });
      return false;
    }
  }

  async deleteTag(tagName: string) {
    const user = auth.currentUser;
    if (!user) return false;

    try {
      runInAction(() => {
        this.setIsCreating(true);
      });

      // Remove from tagPresets (persisted standalone tags)
      const tagPresetsQuery = query(collection(db, 'users', user.uid, 'tagPresets'));
      const tagPresetsSnapshot = await getDocs(tagPresetsQuery);
      const presetToDelete = tagPresetsSnapshot.docs.find(d => d.data().name === tagName);
      if (presetToDelete) {
        await deleteDoc(presetToDelete.ref);
      }

      // Get all documents with the tag and update them
      // Journal entries
      const journalQuery = query(collection(db, 'users', user.uid, 'journal'));
      const journalSnapshot = await getDocs(journalQuery);

      // Update journal entries
      const journalPromises = buildRemoveTagUpdates(journalSnapshot.docs, tagName);

      const tasksQuery = query(collection(db, 'users', user.uid, 'tasks'));
      const tasksSnapshot = await getDocs(tasksQuery);

      const tasksPromises = buildRemoveTagUpdates(tasksSnapshot.docs, tagName);

      // Wait for all updates to complete
      await Promise.all([...journalPromises, ...tasksPromises]);

      // Show success notification
      showSuccess(i18n.t('app.tags.toasts.deleted', { name: tagName }));

      // Update local state
      runInAction(() => {
        this.tags = this.tags.filter(t => t.name !== tagName);
        this.setIsCreating(false);
      });

      return true;
    } catch (error) {
      runInAction(() => {
        console.error('Error deleting tag:', error);
        this.setError(i18n.t('app.tags.errors.deleteFailed'));
        this.setIsCreating(false);
      });
      return false;
    }
  }

  getFilteredTags(searchQuery: string) {
    if (!searchQuery.trim()) {
      return this.tags;
    }

    const lowerQuery = searchQuery.toLowerCase();
    return this.tags.filter(tag => tag.name.toLowerCase().includes(lowerQuery));
  }

  getTagColor(tagName: string): string | null {
    return this.tags.find(tag => tag.name === tagName)?.color || null;
  }

  async setTagColor(tagName: string, color: TagColorId) {
    const user = auth.currentUser;
    if (!user) return false;

    try {
      const tagPresetsQuery = query(collection(db, 'users', user.uid, 'tagPresets'));
      const tagPresetsSnapshot = await getDocs(tagPresetsQuery);
      const preset = tagPresetsSnapshot.docs.find(docSnap => docSnap.data().name === tagName);

      if (preset) {
        await updateDoc(preset.ref, { color });
      } else {
        await addDoc(collection(db, 'users', user.uid, 'tagPresets'), {
          name: tagName,
          createdAt: new Date(),
          color,
        });
      }

      runInAction(() => {
        const tag = this.tags.find(item => item.name === tagName);
        if (tag) tag.color = color;
      });
      showSuccess(i18n.t('app.tags.toasts.colorUpdated', { name: tagName }));
      return true;
    } catch (error) {
      console.error('Error updating tag colour:', error);
      this.setError(i18n.t('app.tags.errors.colorFailed'));
      return false;
    }
  }

  async mergeTags(sourceNames: string[], targetName: string) {
    const user = auth.currentUser;
    const sources = sourceNames.filter(name => name && name !== targetName);
    if (!user || !targetName || sources.length === 0) return false;

    try {
      runInAction(() => {
        this.setIsCreating(true);
      });

      const journalQuery = query(collection(db, 'users', user.uid, 'journal'));
      const journalSnapshot = await getDocs(journalQuery);
      const tasksQuery = query(collection(db, 'users', user.uid, 'tasks'));
      const tasksSnapshot = await getDocs(tasksQuery);
      const tagPresetsQuery = query(collection(db, 'users', user.uid, 'tagPresets'));
      const tagPresetsSnapshot = await getDocs(tagPresetsQuery);

      const documentUpdates = sources.flatMap(source => [
        ...buildRenameTagUpdates(journalSnapshot.docs, source, targetName),
        ...buildRenameTagUpdates(tasksSnapshot.docs, source, targetName),
      ]);

      const sourceNameSet = new Set(sources);
      const presetDeletes = tagPresetsSnapshot.docs
        .filter(docSnap => sourceNameSet.has(docSnap.data().name))
        .map(docSnap => deleteDoc(docSnap.ref));

      const hasTargetPreset = tagPresetsSnapshot.docs.some(
        docSnap => docSnap.data().name === targetName
      );
      const createTargetPreset = hasTargetPreset
        ? Promise.resolve()
        : addDoc(collection(db, 'users', user.uid, 'tagPresets'), {
            name: targetName,
            createdAt: new Date(),
            color: this.getTagColor(targetName),
          });

      await Promise.all([...documentUpdates, ...presetDeletes, createTargetPreset]);

      showSuccess(i18n.t('app.tags.toasts.merged', { name: targetName }));
      await this.fetchTags();
      runInAction(() => {
        this.setIsCreating(false);
      });
      return true;
    } catch (error) {
      runInAction(() => {
        console.error('Error merging tags:', error);
        this.setError(i18n.t('app.tags.errors.mergeFailed'));
        this.setIsCreating(false);
      });
      return false;
    }
  }

  getAvailableTagSuggestions(currentTagsStr: string) {
    // Parse the current tags string into an array, handling multiple commas
    const currentTagNames = new Set(
      currentTagsStr
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)
    );

    // Filter out tags that are already selected
    return (
      this.tags
        .filter(tag => !currentTagNames.has(tag.name))
        // Sort by usage count (most used first)
        .sort((a, b) => b.count - a.count)
        // Limit to a reasonable number of suggestions
        .slice(0, 5)
    );
  }
}

const tagStore = new TagStore();
export default tagStore;
