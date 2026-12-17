/**
 * Converts a Date or a Firestore Timestamp-like value (`toDate()`) to a Date.
 * Strings and numbers return null; callers that accept those keep their own branch.
 */
export function asFirestoreDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'object' && typeof (value as { toDate?: unknown }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}
