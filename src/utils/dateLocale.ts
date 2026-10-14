export function toDateLocale(language?: string | null): string {
  const resolved = language || 'en';
  return resolved.toLowerCase().startsWith('fi') ? 'fi-FI' : 'en-US';
}

export function formatLocaleDate(
  date: Date,
  language?: string | null,
  options?: Intl.DateTimeFormatOptions
): string {
  return date.toLocaleDateString(toDateLocale(language), options);
}
