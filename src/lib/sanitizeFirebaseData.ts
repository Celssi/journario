/**
 * Sanitizes data for storing in Firebase by replacing undefined values with null.
 * Firebase doesn't support undefined values, which can cause errors.
 * 
 * @param data The object to sanitize
 * @returns A new object with undefined values replaced by null
 */
export function sanitizeForFirebase<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as unknown as T;
  }
  
  if (typeof data !== 'object' || data instanceof Date) {
    return data;
  }
  
  if (Array.isArray(data)) {
    return data.map(item => sanitizeForFirebase(item)) as unknown as T;
  }
  
  const result: Record<string, unknown> = {};
  
  Object.entries(data as Record<string, unknown>).forEach(([key, value]) => {
    // Replace undefined with null
    if (value === undefined) {
      result[key] = null;
    } 
    // Recursively sanitize objects
    else if (value !== null && typeof value === 'object') {
      result[key] = sanitizeForFirebase(value);
    } 
    // Keep other values as is
    else {
      result[key] = value;
    }
  });
  
  return result as unknown as T;
} 