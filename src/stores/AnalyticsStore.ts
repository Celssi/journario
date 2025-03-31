import { collection, getDocs } from 'firebase/firestore';
import { makeAutoObservable, runInAction } from 'mobx';

import { auth, db } from '@/lib/firebase';
import { Analytics } from '@/models/analytics';
import { JournalEntry } from '@/models/journal';
import { TaskItem } from '@/models/task';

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

  setAnalytics(analytics: Analytics) {
    this.analytics = analytics;
  }

  // Calculate journal streak (consecutive days with entries)
  calculateJournalStreak(entries: JournalEntry[]): number {
    if (entries.length === 0) return 0;

    const dates = entries
      .filter(entry => entry.createdAt)
      .map(entry => {
        const date = entry.createdAt;
        return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
      });

    // Get unique dates
    const uniqueDates = [...new Set(dates)].sort((a, b) => b - a); // Descending order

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

    const sortedEntries = [...entries].sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
    );

    const firstEntry = sortedEntries[0];
    const lastEntry = sortedEntries[sortedEntries.length - 1];

    const totalWeeks = Math.max(
      1,
      Math.ceil(
        (lastEntry.createdAt.getTime() - firstEntry.createdAt.getTime()) / (7 * 24 * 60 * 60 * 1000)
      )
    );

    return entries.length / totalWeeks;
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
          createdAt: data.createdAt?.toDate() || new Date(),
          tags: data.tags || [],
        } as JournalEntry);
      });

      taskSnapshot.forEach(doc => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          completedAt: data.completedAt?.toDate(),
          tags: data.tags || [],
        } as TaskItem);
      });

      // Sort entries by date (newest first)
      journalEntries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      // Calculate entries by month
      const entriesByMonth: { [key: string]: number } = {};
      journalEntries.forEach(entry => {
        const monthYear = entry.createdAt.toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        });
        entriesByMonth[monthYear] = (entriesByMonth[monthYear] || 0) + 1;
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

      const moodTrend = journalEntries
        .filter(entry => entry.mood)
        .map(entry => ({
          date: entry.createdAt.toISOString().split('T')[0],
          mood: entry.mood as string,
          moodValue: moodValues[entry.mood?.toLowerCase() as keyof typeof moodValues] ?? 4,
          rawDate: entry.createdAt,
        }))
        .sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime())
        .map(({ date, mood, moodValue }) => ({ date, mood, moodValue }));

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
          const completionDate = new Date(
            task.completedAt.getFullYear(),
            task.completedAt.getMonth(),
            task.completedAt.getDate()
          );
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
        const averageTasksCreated =
          moodDates.length > 0 ? tasksCreatedOnMoodDays.length / moodDates.length : 0;

        // Average journal entry length for this mood
        const averageJournalLength =
          moodEntries.length > 0
            ? moodEntries.reduce((acc, entry) => acc + (entry.content?.length || 0), 0) /
              moodEntries.length
            : 0;

        return {
          mood,
          completionRate: tasksCompletedOnMoodDays,
          averageTasksCreated,
          averageJournalLength: Math.round(averageJournalLength),
        };
      });

      const analyticsData: Analytics = {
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
        this.setAnalytics(analyticsData);
        this.setLoading(false);
      });
    } catch (error) {
      runInAction(() => {
        console.error('Error fetching analytics:', error);
        this.setError('Failed to load analytics');
        this.setLoading(false);
      });
    }
  }

  // Calculate 30-day mood score for the MoodScoreMiniCard
  async calculateMoodScore(): Promise<number> {
    const user = auth.currentUser;
    if (!user) return 0;

    try {
      const journalRef = collection(db, 'users', user.uid, 'journal');
      const journalSnapshot = await getDocs(journalRef);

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

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const moods = journalSnapshot.docs
        .map(doc => {
          const data = doc.data();
          return {
            mood: data.mood,
            createdAt: data.createdAt?.toDate(),
          };
        })
        .filter(entry => entry.mood && entry.createdAt >= thirtyDaysAgo)
        .map(entry => moodValues[entry.mood?.toLowerCase() as keyof typeof moodValues] ?? 4);

      return moods.length > 0
        ? Math.round((moods.reduce((a, b) => a + b, 0) / moods.length) * 10) / 10
        : 0;
    } catch (error) {
      console.error('Error calculating mood score:', error);
      return 0;
    }
  }
}

const analyticsStore = new AnalyticsStore();
export default analyticsStore;
