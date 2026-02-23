export interface Analytics {
  totalJournalEntries: number;
  journalEntriesByMonth: Record<string, number>;
  journalEntriesByMood: Record<string, number>;
  totalTasks: number;
  completedTasks: number;
  skippedTasks: number;
  tasksByPriority: Record<string, number>;
  taskCompletionRate: number;
  taskSkipRate: number;
  tasksByTag: Record<string, number>;
  journalsByTag: Record<string, number>;
  journalStreak: number;
  averageJournalEntriesPerWeek: number;
  moodTrend: Array<{ date: string; mood: string; moodValue: number }>;
  moodTaskCorrelation: Array<{
    mood: string;
    completionRate: number;
    averageTasksCreated: number;
    averageJournalLength: number;
  }>;
}
