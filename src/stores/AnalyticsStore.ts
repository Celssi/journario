import { collection, getDocs } from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import i18n from '@/i18n/config';
import { auth, db } from '@/lib/firebase';
import { stripHtml } from '@/lib/utils';
import { Analytics } from '@/models/analytics';
import { JournalEntry } from '@/models/journal';
import { TaskItem } from '@/models/task';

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

  // Calculate journal streak (consecutive days with entries)
  calculateJournalStreak(entries: JournalEntry[]): number {
    if (entries.length === 0) return 0;

    const dates = entries.reduce<number[]>((acc, entry) => {
      if (!entry.createdAt) {
        return acc;
      }

      const date = entry.createdAt;
      acc.push(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime());
      return acc;
    }, []);

    // Get unique dates
    const uniqueDates = [...new Set(dates)].toSorted((a, b) => b - a);

    // Check if there's an entry for today
    const today = new Date();
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

    let streak = 0;
    let currentDate = todayDate;

    if (uniqueDates[0] === todayDate) {
      streak = 1;

      for (let i = 1; i < uniqueDates.length; i++) {
        const expectedPreviousDate = currentDate - 86400000; // 86400000 ms = 1 day
        if (uniqueDates[i] === expectedPreviousDate) {
          streak++;
          currentDate = expectedPreviousDate;
        } else {
          break;
        }
      }
    }

    return streak;
  }

  calculateAverageEntriesPerWeek(entries: JournalEntry[]): number {
    if (entries.length === 0) return 0;

    const firstEntry = entries[entries.length - 1];
    const lastEntry = entries[0];

    const totalWeeks = Math.ceil(
      (lastEntry.createdAt.getTime() - firstEntry.createdAt.getTime()) / (7 * 24 * 60 * 60 * 1000)
    );

    return totalWeeks > 0 ? entries.length / totalWeeks : entries.length;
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

      // Calculate mood trend over time
      const moodValues = {
        excited: 8,
        happy: 7,
        grateful: 6,
        calm: 5,
        neutral: 4,
        tired: 3,
        anxious: 2,
        sad: 1,
        angry: 0,
      };

      // Calculate last 30 days mood score
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const moodTrendWithDates = journalEntries.flatMap(entry => {
        if (!entry.mood) {
          return [];
        }

        return [
          {
            date: entry.createdAt.toISOString().split('T')[0],
            mood: entry.mood as string,
            moodValue: moodValues[entry.mood?.toLowerCase() as keyof typeof moodValues] ?? 4,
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
