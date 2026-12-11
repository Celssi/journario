export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  timezone?: string;
  /** Minutes before a timed due date the reminder is sent (15, 30 or 60). */
  reminderLeadMinutes?: number;
  /** Hour of day used to remind tasks with a date but no time (0-23). */
  dateOnlyReminderHour?: number;
  pushSubscriptions?: Array<{
    endpoint: string;
    expirationTime: number | null;
    keys: { p256dh: string; auth: string };
    createdAt: string;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}
