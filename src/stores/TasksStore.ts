import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import i18n from '@/i18n/config';
import { auth, db } from '@/lib/firebase';
import { sanitizeForFirebase } from '@/lib/sanitizeFirebaseData';
import { showError, showSuccess } from '@/lib/toast';
import { Task } from '@/models/task';
import { type GetOpenTasksOptions, getOpenTasks } from '@/utils/openTasks';

import ErrorStore from './ErrorStore';

/** Which tasks the list shows: open only, completed history, or both. */
export type TasksView = 'active' | 'completed' | 'all';

class TasksStore {
  tasks: Task[] = [];
  historyTasks: Task[] = [];
  currentTask: Task | null = null;
  loading = false;
  historyLoading = false;
  error = '';
  /** Which tasks the list shows: open, completed history, or both. */
  tasksView: TasksView = 'active';
  /** True when the open list is empty but the user has tasks that are hidden. */
  hasHiddenTasks = false;
  sortBy: 'createdAt' | 'dueDate' | 'priority' = 'createdAt';
  sortOrder: 'asc' | 'desc' = 'asc';
  uniqueTags: string[] = [];
  selectedTag: string | null = null;

  constructor() {
    makeAutoObservable(this);

    // Bind methods to ensure correct 'this' context
    this.fetchTasks = this.fetchTasks.bind(this);
    this.fetchHistoryTasks = this.fetchHistoryTasks.bind(this);
    this.fetchTask = this.fetchTask.bind(this);
    this.addTask = this.addTask.bind(this);
    this.updateTaskStatus = this.updateTaskStatus.bind(this);
    this.updateTaskSkipped = this.updateTaskSkipped.bind(this);
    this.deleteTask = this.deleteTask.bind(this);
    this.getFilteredTasks = this.getFilteredTasks.bind(this);
    this.getOpenTasks = this.getOpenTasks.bind(this);
  }

  setLoading(loading: boolean) {
    this.loading = loading;
  }

  setError(error: string) {
    this.error = error;
    // Also add to ErrorStore
    if (error) {
      ErrorStore.addError(error, 'TasksStore', 'error');
    }
  }

  setTasksView(tasksView: TasksView) {
    this.tasksView = tasksView;
    this.fetchTasks();
  }

  setSortBy(sortBy: 'createdAt' | 'dueDate' | 'priority') {
    this.sortBy = sortBy;
    this.fetchTasks();
  }

  setSortOrder(sortOrder: 'asc' | 'desc') {
    this.sortOrder = sortOrder;
    this.fetchTasks();
  }

  setTasks(tasks: Task[]) {
    this.tasks = tasks;
    this.extractUniqueTags();
  }

  setCurrentTask(task: Task | null) {
    this.currentTask = task;
  }

  extractUniqueTags() {
    const allTags = this.tasks.flatMap(task => task.tags || []);
    this.uniqueTags = [...new Set(allTags)];
  }

  setSelectedTag(tag: string | null) {
    this.selectedTag = tag;
  }

  // Helper to get filtered and grouped tasks based on current filters
  getFilteredTasks() {
    // Filter by tag and completed/skipped status
    return this.tasks.filter(
      task =>
        // Filter by selected tag if any
        (!this.selectedTag || (task.tags && task.tags.includes(this.selectedTag))) &&
        // Filter out skipped and completed tasks unless the view includes them
        (this.tasksView === 'all' || (!task.completed && !task.skipped))
    );
  }

  /**
   * Open (not completed or skipped) tasks, in the same order as this.tasks —
   * i.e. in the list's current sort order. No extra Firestore query is made;
   * this only filters the already-loaded list. An optional tag limits the
   * result to tasks carrying that tag. Never returns null or undefined.
   */
  getOpenTasks(options: GetOpenTasksOptions = {}): Task[] {
    return getOpenTasks(this.tasks, options);
  }

  async fetchTasks() {
    const user = auth.currentUser;
    if (!user) return;

    try {
      this.setLoading(true);
      this.setError('');

      let taskQuery;

      if (this.tasksView !== 'active') {
        taskQuery = query(
          collection(db, 'users', user.uid, 'tasks'),
          orderBy(this.sortBy === 'priority' ? 'priority' : this.sortBy, this.sortOrder)
        );
      } else {
        taskQuery = query(
          collection(db, 'users', user.uid, 'tasks'),
          where('completed', '==', false),
          where('skipped', '==', false),
          orderBy(this.sortBy === 'priority' ? 'priority' : this.sortBy, this.sortOrder)
        );
      }

      const snapshot = await getDocs(taskQuery);
      let hasHiddenTasks = false;
      if (this.tasksView === 'active' && snapshot.empty) {
        const anyTaskSnapshot = await getDocs(
          query(collection(db, 'users', user.uid, 'tasks'), limit(1))
        );
        hasHiddenTasks = !anyTaskSnapshot.empty;
      }

      const fetchedTasks = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt:
            data.createdAt instanceof Date
              ? data.createdAt
              : data.createdAt?.toDate?.()
                ? data.createdAt.toDate()
                : data.createdAt,
          dueDate:
            data.dueDate instanceof Date
              ? data.dueDate
              : data.dueDate?.toDate?.()
                ? data.dueDate.toDate()
                : data.dueDate,
          skipped: data.skipped || false,
          completedAt:
            data.completedAt instanceof Date
              ? data.completedAt
              : data.completedAt?.toDate?.()
                ? data.completedAt.toDate()
                : data.completedAt || null,
        };
      }) as Task[];

      runInAction(() => {
        this.hasHiddenTasks = hasHiddenTasks;
        this.setTasks(fetchedTasks);
        this.setLoading(false);
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching tasks:', error);
        this.setError(i18n.t('app.tasks.errors.loadFailed'));
        this.setLoading(false);
      });
    }
  }

  async fetchHistoryTasks() {
    const user = auth.currentUser;
    if (!user) return;

    try {
      runInAction(() => {
        this.historyLoading = true;
      });

      const snapshot = await getDocs(
        query(collection(db, 'users', user.uid, 'tasks'), where('completed', '==', true))
      );
      const fetchedTasks = snapshot.docs.map(docSnap => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          createdAt:
            data.createdAt instanceof Date
              ? data.createdAt
              : data.createdAt?.toDate?.()
                ? data.createdAt.toDate()
                : data.createdAt,
          dueDate:
            data.dueDate instanceof Date
              ? data.dueDate
              : data.dueDate?.toDate?.()
                ? data.dueDate.toDate()
                : data.dueDate,
          updatedAt:
            data.updatedAt instanceof Date
              ? data.updatedAt
              : data.updatedAt?.toDate?.()
                ? data.updatedAt.toDate()
                : data.updatedAt,
          completedAt:
            data.completedAt instanceof Date
              ? data.completedAt
              : data.completedAt?.toDate?.()
                ? data.completedAt.toDate()
                : data.completedAt || data.updatedAt?.toDate?.() || data.updatedAt || null,
          skipped: data.skipped || false,
        };
      }) as Task[];

      runInAction(() => {
        this.historyTasks = fetchedTasks;
        this.historyLoading = false;
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching completed tasks:', error);
        this.setError(i18n.t('app.tasks.errors.loadFailed'));
        this.historyLoading = false;
      });
    }
  }

  async fetchTask(id: string) {
    const user = auth.currentUser;
    if (!user || !id) return;

    try {
      this.setLoading(true);
      this.setError('');

      const taskRef = doc(db, 'users', user.uid, 'tasks', id);
      const taskSnap = await getDoc(taskRef);

      if (!taskSnap.exists()) {
        runInAction(() => {
          this.setError(i18n.t('app.tasks.errors.notFound'));
          this.setLoading(false);
        });
        return;
      }

      const data = taskSnap.data();
      const task = {
        id: taskSnap.id,
        title: data.title,
        description: data.description,
        completed: data.completed,
        skipped: data.skipped,
        dueDate:
          data.dueDate instanceof Date
            ? data.dueDate
            : data.dueDate?.toDate?.()
              ? data.dueDate.toDate()
              : data.dueDate,
        dueTime: data.dueTime || null,
        priority: data.priority,
        tags: data.tags,
        createdAt:
          data.createdAt instanceof Date
            ? data.createdAt
            : data.createdAt?.toDate?.()
              ? data.createdAt.toDate()
              : data.createdAt,
        updatedAt:
          data.updatedAt instanceof Date
            ? data.updatedAt
            : data.updatedAt?.toDate?.()
              ? data.updatedAt.toDate()
              : data.updatedAt,
        recurrence: data.recurrence
          ? {
              ...data.recurrence,
              endDate:
                data.recurrence.endDate instanceof Date
                  ? data.recurrence.endDate
                  : data.recurrence.endDate?.toDate?.()
                    ? data.recurrence.endDate.toDate()
                    : data.recurrence.endDate,
            }
          : undefined,
      } as Task;

      runInAction(() => {
        this.setCurrentTask(task);
        this.setLoading(false);
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching task:', error);
        this.setError(i18n.t('app.tasks.errors.loadFailed'));
        this.setLoading(false);
      });
    }
  }

  async addTask(taskData: Partial<Task>) {
    const user = auth.currentUser;
    if (!user) {
      this.setError(i18n.t('app.tasks.errors.mustBeLoggedIn'));
      return null;
    }

    if (!taskData.title || !taskData.title.trim()) {
      this.setError(i18n.t('app.tasks.errors.titleRequired'));
      return null;
    }

    try {
      this.setLoading(true);
      this.setError('');

      // Filter out empty strings and undefined values
      const cleanTaskData = Object.entries(taskData).reduce<Partial<Task>>((acc, [key, value]) => {
        // Skip empty strings, null, or undefined
        if (value !== undefined && value !== null && value !== '') {
          // Handle string dueDate vs Date
          if (key === 'dueDate' && typeof value === 'string') {
            acc.dueDate = new Date(value);
          } else {
            (acc[key as keyof Task] as unknown) = value;
          }
        }
        return acc;
      }, {});

      // Create a new task object from the cleaned data
      const newTask = sanitizeForFirebase({
        ...cleanTaskData,
        completed: false,
        skipped: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const docRef = await addDoc(collection(db, 'users', user.uid, 'tasks'), newTask);

      // Refresh tasks
      await this.fetchTasks();
      return docRef.id;
    } catch (error) {
      runInAction(() => {
        console.error('Error adding task:', error);
        this.setError(i18n.t('app.tasks.errors.saveFailed'));
      });
      return null;
    } finally {
      runInAction(() => {
        this.setLoading(false);
      });
    }
  }

  async updateTaskStatus(taskId: string, completed: boolean) {
    const user = auth.currentUser;
    if (!user) {
      this.setError(i18n.t('app.tasks.errors.mustBeLoggedIn'));
      return false;
    }

    try {
      this.setLoading(true);
      const taskRef = doc(db, 'users', user.uid, 'tasks', taskId);

      // Get the task data to retrieve the title for the toast message
      const taskSnap = await getDoc(taskRef);
      const taskData = taskSnap.data();
      const taskTitle = taskData?.title || i18n.t('app.tasks.toasts.untitled');

      await updateDoc(
        taskRef,
        sanitizeForFirebase({
          completed,
          updatedAt: new Date(),
          ...(completed ? { completedAt: new Date() } : {}),
        })
      );

      // Show success notification
      if (completed) {
        showSuccess(i18n.t('app.tasks.toasts.completed', { title: taskTitle }));
      } else {
        showSuccess(i18n.t('app.tasks.toasts.uncompleted', { title: taskTitle }));
      }

      runInAction(() => {
        const updatedTasks = this.tasks.map(task => {
          if (task.id === taskId) {
            return { ...task, completed };
          }
          return task;
        });
        this.setTasks(updatedTasks);
        this.setLoading(false);
      });
      return true;
    } catch (error) {
      runInAction(() => {
        console.error('Error updating task:', error);
        this.setError(i18n.t('app.tasks.errors.updateFailed'));
        showError(i18n.t('app.tasks.errors.statusUpdateFailed'));
        this.setLoading(false);
      });
      return false;
    }
  }

  /** Sets a task's skipped flag. Callers are responsible for user-facing feedback. */
  async updateTaskSkipped(taskId: string, skipped: boolean) {
    const user = auth.currentUser;
    if (!user) {
      this.setError(i18n.t('app.tasks.errors.mustBeLoggedIn'));
      return false;
    }

    try {
      this.setLoading(true);
      const taskRef = doc(db, 'users', user.uid, 'tasks', taskId);
      await updateDoc(taskRef, sanitizeForFirebase({ skipped, updatedAt: new Date() }));

      runInAction(() => {
        this.setTasks(this.tasks.map(task => (task.id === taskId ? { ...task, skipped } : task)));
        this.setLoading(false);
      });
      return true;
    } catch (error) {
      runInAction(() => {
        console.error('Error updating task skipped status:', error);
        this.setError(i18n.t('app.tasks.errors.updateFailed'));
        this.setLoading(false);
      });
      return false;
    }
  }

  async deleteTask(taskId: string) {
    const user = auth.currentUser;
    if (!user) {
      this.setError(i18n.t('app.tasks.errors.mustBeLoggedIn'));
      return false;
    }

    try {
      this.setLoading(true);
      const taskRef = doc(db, 'users', user.uid, 'tasks', taskId);

      // Get the task data to retrieve the title before deleting
      const taskSnap = await getDoc(taskRef);
      const taskData = taskSnap.data();
      const taskTitle = taskData?.title || i18n.t('app.tasks.toasts.untitled');

      // Delete the task
      await deleteDoc(taskRef);

      // Show success notification
      showSuccess(i18n.t('app.tasks.toasts.deleted', { title: taskTitle }));

      runInAction(() => {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.extractUniqueTags();
        this.setLoading(false);
      });
      return true;
    } catch (error) {
      runInAction(() => {
        console.error('Error deleting task:', error);
        this.setError(i18n.t('app.tasks.deleteError'));
        showError(i18n.t('app.tasks.deleteError'));
        this.setLoading(false);
      });
      return false;
    }
  }
}

const tasksStore = new TasksStore();
export default tasksStore;
