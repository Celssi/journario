export const COMMON_TIMEZONES = [
  'Europe/Helsinki',
  'Europe/Stockholm',
  'Europe/Tallinn',
  'Europe/Oslo',
  'Europe/Copenhagen',
  'Europe/Berlin',
  'Europe/Paris',
  'Europe/Madrid',
  'Europe/London',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
];

export function getAllTimezones(): string[] {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return COMMON_TIMEZONES;
  }
}

export function timezoneOffsetLabel(timeZone: string, date: Date = new Date()): string {
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
      .formatToParts(date)
      .find(p => p.type === 'timeZoneName')?.value;
    return part === 'GMT' ? 'UTC' : (part ?? '').replace('GMT', 'UTC');
  } catch {
    return '';
  }
}

export function timezoneLabel(timeZone: string, date?: Date): string {
  const offset = timezoneOffsetLabel(timeZone, date);
  const name = timeZone.replace(/_/g, ' ');
  return offset && timeZone !== 'UTC' ? `${name} (${offset})` : name;
}

export function filterTimezones(zones: string[], query: string): string[] {
  const q = query.trim().toLowerCase().replace(/\s+/g, '_');
  if (!q) return zones;
  return zones.filter(zone => zone.toLowerCase().includes(q));
}
