// Free tier limits. Enforced in MobX stores before writes. Firestore rules
// cannot count subcollection documents, so these are not security boundaries.
export const FREE_TIER_LIMITS = {
  JOURNAL_ENTRIES: 5,
  TASK_ITEMS: 10,
  TAGS: 5,
};

// Check if a user has reached their journal entry limit
export const hasReachedJournalLimit = (entriesCount: number, isPremium?: boolean): boolean => {
  if (isPremium) return false;
  return entriesCount >= FREE_TIER_LIMITS.JOURNAL_ENTRIES;
};

// Check if a user has reached their task limit
export const hasReachedTaskLimit = (tasksCount: number, isPremium?: boolean): boolean => {
  if (isPremium) return false;
  return tasksCount >= FREE_TIER_LIMITS.TASK_ITEMS;
};

// Check if a user has reached their tag limit
export const hasReachedTagLimit = (tagsCount: number, isPremium?: boolean): boolean => {
  if (isPremium) return false;
  return tagsCount >= FREE_TIER_LIMITS.TAGS;
};
