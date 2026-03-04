import * as admin from 'firebase-admin';
import { getMessaging } from 'firebase-admin/messaging';
import { onSchedule } from 'firebase-functions/v2/scheduler';

admin.initializeApp();

const db = admin.firestore();

interface FCMToken {
  token: string;
  deviceType: string;
  lastActive: string;
}

interface TaskDoc {
  title: string;
  completed: boolean;
  skipped: boolean;
  dueDate?: admin.firestore.Timestamp | null;
  dueTime?: string | null;
}

/**
 * Get current time in a given timezone, formatted as YYYY-MM-DD and HH:mm
 */
function getNowInTimezone(timezone: string): { dateStr: string; timeStr: string } {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const year = parts.find(p => p.type === 'year')?.value || '';
  const month = parts.find(p => p.type === 'month')?.value || '';
  const day = parts.find(p => p.type === 'day')?.value || '';
  const hour = parts.find(p => p.type === 'hour')?.value || '';
  const minute = parts.find(p => p.type === 'minute')?.value || '';
  const dateStr = `${year}-${month}-${day}`;
  const timeStr = `${hour}:${minute}`;
  return { dateStr, timeStr };
}

/**
 * Check if dueTime (HH:mm) is within the current 15-minute window in user's timezone
 */
function isDueTimeInWindow(
  dueTime: string,
  currentTimeStr: string,
  currentDateStr: string,
  dueDateStr: string
): boolean {
  if (currentDateStr !== dueDateStr) return false;
  const [dueHour, dueMin] = dueTime.split(':').map(Number);
  const [currHour, currMin] = currentTimeStr.split(':').map(Number);
  const dueMinutes = dueHour * 60 + dueMin;
  const currMinutes = currHour * 60 + currMin;
  // Due within next 15 minutes (inclusive of current minute)
  return dueMinutes >= currMinutes && dueMinutes < currMinutes + 15;
}

export const sendTaskNotifications = onSchedule(
  { schedule: 'every 15 minutes', timeZone: 'UTC' },
  async () => {
    const usersSnapshot = await db.collection('users').get();

    for (const userDoc of usersSnapshot.docs) {
      const uid = userDoc.id;
      const userData = userDoc.data();
      const fcmTokens: FCMToken[] = userData.fcmTokens || [];
      const timezone = userData.timezone || 'UTC';

      if (fcmTokens.length === 0) continue;

      const { dateStr: todayStr, timeStr: nowTimeStr } = getNowInTimezone(timezone);

      const tasksSnapshot = await db
        .collection('users')
        .doc(uid)
        .collection('tasks')
        .where('completed', '==', false)
        .where('skipped', '==', false)
        .get();

      const notifications: { title: string; body: string; data: Record<string, string> }[] = [];

      for (const taskDoc of tasksSnapshot.docs) {
        const data = taskDoc.data() as TaskDoc;
        const dueDate = data.dueDate;
        const dueTime = data.dueTime;

        if (!dueDate || !dueTime) continue;

        const dueDateTimestamp = dueDate instanceof admin.firestore.Timestamp ? dueDate : dueDate;
        const dueDateObj = dueDateTimestamp.toDate();
        const dueDateStr = dueDateObj.toISOString().split('T')[0];

        if (!isDueTimeInWindow(dueTime, nowTimeStr, todayStr, dueDateStr)) continue;

        const [hour, min] = dueTime.split(':').map(Number);
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const ampm = hour < 12 ? 'AM' : 'PM';
        const displayTime = `${hour12}:${min.toString().padStart(2, '0')} ${ampm}`;

        notifications.push({
          title: 'Task due',
          body: `${data.title} - due at ${displayTime}`,
          data: { taskId: taskDoc.id, type: 'task_due' },
        });
      }

      if (notifications.length === 0) continue;

      const messaging = getMessaging();
      const tokens = fcmTokens.map(t => t.token).filter(Boolean);

      for (const notif of notifications) {
        try {
          await messaging.sendEachForMulticast({
            tokens,
            notification: {
              title: notif.title,
              body: notif.body,
            },
            data: notif.data,
          });
        } catch (err) {
          console.error(`FCM send failed for user ${uid}:`, err);
        }
      }
    }
  }
);
