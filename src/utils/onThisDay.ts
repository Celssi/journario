export type MemoryEntry = {
  id: string;
  title?: string;
  content?: string;
  mood?: string | null;
  createdAt: Date;
};

export type OnThisDayMemory = MemoryEntry & {
  yearsAgo: number;
};

function monthDayKey(date: Date): string {
  return `${date.getMonth() + 1}-${date.getDate()}`;
}

export function findOnThisDayMemories(
  entries: MemoryEntry[],
  today = new Date()
): OnThisDayMemory[] {
  const todayKey = monthDayKey(today);
  const todayYear = today.getFullYear();

  return entries
    .flatMap(entry => {
      if (!entry.createdAt || Number.isNaN(entry.createdAt.getTime())) return [];
      if (monthDayKey(entry.createdAt) !== todayKey) return [];
      const yearsAgo = todayYear - entry.createdAt.getFullYear();
      if (yearsAgo < 1) return [];
      return [{ ...entry, yearsAgo }];
    })
    .sort((a, b) => b.yearsAgo - a.yearsAgo || b.createdAt.getTime() - a.createdAt.getTime());
}
