import { collection, getDocs } from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import i18n from '@/i18n/config';
import { auth, db } from '@/lib/firebase';
import { stripHtml } from '@/lib/utils';
import { Analytics } from '@/models/analytics';
import { JournalEntry } from '@/models/journal';
import { TaskItem } from '@/models/task';
import { averageEntriesPerWeek, calculateJournalStreak } from '@/utils/journalStats';
import { formatLocalDateKey } from '@/utils/journalUtils';
import { type MoodScoredEntry, moodValueFor } from '@/utils/moodScore';

import ErrorStore from './ErrorStore';

class AnalyticsStore {
  analytics: Analytics = {
    totalJournalEntries: 0,
    journalEntriesByMonth: {},
    journalEntriesByMood: {},
    totalTasks: 0,
    completedTasks: 0,
    skippedTasks: 0,
    tasksByPriority: {},
    taskCompletionRate: 0,
    taskSkipRate: 0,
    tasksByTag: {},
    journalsByTag: {},
    journalStreak: 0,
    averageJournalEntriesPerWeek: 0,
    moodTrend: [],
    moodTaskCorrelation: [],
  };
  /** Mood + date of every entry, for the shared mood score calculation. */
  moodEntries: MoodScoredEntry[] = [];
  loading = true;
  error = '';

  constructor() {
    makeAutoObservable(this);

    // Bind methods to ensure correct 'this' context
    this.fetchAnalytics = this.fetchAnalytics.bind(this);
    this.calculateJournalStreak = this.calculateJournalStreak.bind(this);
    this.calculateAverageEntriesPerWeek = this.calculateAverageEntriesPerWeek.bind(this);
  }

  setLoading(loading: boolean) {
    this.loading = loading;
  }

  setError(error: string) {
    this.error = error;
    // Also add to ErrorStore
    if (error) {
      ErrorStore.addError(error, 'AnalyticsStore', 'error');
    }
  }

  setAnalytics(analytics: Analytics) {
    this.analytics = analytics;
  }

  calculateJournalStreak(entries: JournalEntry[]): number {
    return calculateJournalStreak(entries.map(entry => entry.createdAt).filter(Boolean));
  }

  calculateAverageEntriesPerWeek(entries: JournalEntry[]): number {
    return averageEntriesPerWeek(entries.map(entry => entry.createdAt).filter(Boolean));
  }

  async fetchAnalytics() {
    const user = auth.currentUser;
    if (!user) return;

    this.setLoading(true);
    try {
      const journalRef = collection(db, 'users', user.uid, 'journal');
      const taskRef = collection(db, 'users', user.uid, 'tasks');

      const [journalSnapshot, taskSnapshot] = await Promise.all([
        getDocs(journalRef),
        getDocs(taskRef),
      ]);

      const journalEntries: JournalEntry[] = [];
      const tasks: TaskItem[] = [];

      journalSnapshot.forEach(doc => {
        const data = doc.data();
        journalEntries.push({
          id: doc.id,
          ...data,
          createdAt:
            data.createdAt instanceof Date
              ? data.createdAt
              : data.createdAt?.toDate?.()
                ? data.createdAt.toDate()
                : new Date(),
          tags: data.tags || [],
        } as JournalEntry);
      });

      taskSnapshot.forEach(doc => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          ...data,
          createdAt:
            data.createdAt instanceof Date
              ? data.createdAt
              : data.createdAt?.toDate?.()
                ? data.createdAt.toDate()
                : new Date(),
          completedAt:
            data.completedAt instanceof Date
              ? data.completedAt
              : data.completedAt?.toDate?.()
                ? data.completedAt.toDate()
                : null,
          tags: data.tags || [],
        } as TaskItem);
      });

      // Sort entries by date (newest first)
      journalEntries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      // Calculate entries by month
      const entriesByMonth: { [key: string]: number } = {};
      journalEntries.forEach(entry => {
        const year = entry.createdAt.getFullYear();
        const month = String(entry.createdAt.getMonth() + 1).padStart(2, '0');
        const monthKey = `${year}-${month}`; // YYYY-MM (locale-independent)
        entriesByMonth[monthKey] = (entriesByMonth[monthKey] || 0) + 1;
      });

      // Calculate entries by mood
      const entriesByMood: { [key: string]: number } = {};
      journalEntries.forEach(entry => {
        if (entry.mood) {
          entriesByMood[entry.mood] = (entriesByMood[entry.mood] || 0) + 1;
        }
      });

      // Calculate tasks by priority
      const tasksByPriority: { [key: string]: number } = {};
      tasks.forEach(task => {
        if (task.priority) {
          tasksByPriority[task.priority] = (tasksByPriority[task.priority] || 0) + 1;
        }
      });

      // Calculate tasks and journals by tag
      const tasksByTag: { [key: string]: number } = {};
      const journalsByTag: { [key: string]: number } = {};

      tasks.forEach(task => {
        task.tags?.forEach(tag => {
          tasksByTag[tag] = (tasksByTag[tag] || 0) + 1;
        });
      });

      journalEntries.forEach(entry => {
        entry.tags?.forEach(tag => {
          journalsByTag[tag] = (journalsByTag[tag] || 0) + 1;
        });
      });

      const completedTasks = tasks.filter(task => task.completed).length;
      const skippedTasks = tasks.filter(task => task.skipped).length;
      const taskCompletionRate = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;
      const taskSkipRate = tasks.length > 0 ? (skippedTasks / tasks.length) * 100 : 0;

      const streak = this.calculateJournalStreak(journalEntries);
      const averageEntriesPerWeek = this.calculateAverageEntriesPerWeek(journalEntries);

      const moodTrendWithDates = journalEntries.flatMap(entry => {
        if (!entry.mood) {
          return [];
        }

        return [
          {
            date: formatLocalDateKey(entry.createdAt),
            mood: entry.mood as string,
            moodValue: moodValueFor(entry.mood) ?? 4,
            rawDate: entry.createdAt,
          },
        ];
      });

      moodTrendWithDates.sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime());

      const moodTrend = moodTrendWithDates.map(({ date, mood, moodValue }) => ({
        date,
        mood,
        moodValue,
      }));

      // Calculate mood-task correlation with additional metrics
      const moodTaskCorrelation = Object.entries(entriesByMood).map(([mood]) => {
        const moodEntries = journalEntries.filter(entry => entry.mood === mood);
        const moodDates = moodEntries.map(
          entry =>
            new Date(
              entry.createdAt.getFullYear(),
              entry.createdAt.getMonth(),
              entry.createdAt.getDate()
            )
        );

        // Tasks completed on mood days (using completedAt)
        const tasksCompletedOnMoodDays = tasks.filter(task => {
          if (!task.completedAt) return false;

          // Make sure completedAt is a Date object
          const completionDate =
            task.completedAt instanceof Date
              ? new Date(
                  task.completedAt.getFullYear(),
                  task.completedAt.getMonth(),
                  task.completedAt.getDate()
                )
              : null;

          if (!completionDate) return false;

          return moodDates.some(
            date =>
              date.getFullYear() === completionDate.getFullYear() &&
              date.getMonth() === completionDate.getMonth() &&
              date.getDate() === completionDate.getDate()
          );
        }).length;

        // Tasks created on mood days
        const tasksCreatedOnMoodDays = tasks.filter(task => {
          if (!task.createdAt) return false;
          const taskDate = new Date(
            task.createdAt.getFullYear(),
            task.createdAt.getMonth(),
            task.createdAt.getDate()
          );
          return moodDates.some(
            date =>
              date.getFullYear() === taskDate.getFullYear() &&
              date.getMonth() === taskDate.getMonth() &&
              date.getDate() === taskDate.getDate()
          );
        });

        // Average tasks created per day with this mood
        const averageTasksCreated = tasksCreatedOnMoodDays.length / moodDates.length;

        // Average journal entry length for this mood
        const averageJournalLength =
          moodEntries.reduce(
            (acc, entry) => acc + (stripHtml(entry.content || '').length || 0),
            0
          ) / moodEntries.length;

        return {
          mood,
          completionRate: tasksCompletedOnMoodDays,
          averageTasksCreated,
          averageJournalLength: Math.round(averageJournalLength),
        };
      });

      const updatedAnalytics: Analytics = {
        totalJournalEntries: journalEntries.length,
        journalEntriesByMonth: entriesByMonth,
        journalEntriesByMood: entriesByMood,
        totalTasks: tasks.length,
        completedTasks,
        skippedTasks,
        tasksByPriority,
        taskCompletionRate,
        taskSkipRate,
        tasksByTag,
        journalsByTag,
        journalStreak: streak,
        averageJournalEntriesPerWeek: averageEntriesPerWeek,
        moodTrend,
        moodTaskCorrelation,
      };

      runInAction(() => {
        this.error = '';
        this.moodEntries = journalEntries.map(entry => ({
          mood: entry.mood,
          createdAt: entry.createdAt,
        }));
        this.setAnalytics(updatedAnalytics);
        this.setLoading(false);
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching analytics:', error);
        this.setError(i18n.t('app.analytics.errors.unableToLoad'));
        this.setLoading(false);
      });
    }
  }
}

const analyticsStore = new AnalyticsStore();
export default analyticsStore;
