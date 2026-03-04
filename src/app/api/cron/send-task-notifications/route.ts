import * as admin from 'firebase-admin';
import webpush from 'web-push';

import { NextResponse } from 'next/server';

import { db } from '@/lib/firebase-admin';

interface PushSubscription {
  endpoint: string;
  expirationTime: number | null;
  keys: { p256dh: string; auth: string };
  createdAt: string;
}

interface TaskDoc {
  title: string;
  completed: boolean;
  skipped: boolean;
  dueDate?: admin.firestore.Timestamp | null;
  dueTime?: string | null;
}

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
  return {
    dateStr: `${year}-${month}-${day}`,
    timeStr: `${hour}:${minute}`,
  };
}

function getDateInTimezone(date: Date, timezone: string): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find(p => p.type === 'year')?.value || '';
  const month = parts.find(p => p.type === 'month')?.value || '';
  const day = parts.find(p => p.type === 'day')?.value || '';
  return `${year}-${month}-${day}`;
}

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
  return dueMinutes >= currMinutes && dueMinutes < currMinutes + 15;
}

function verifyCronSecret(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7) === secret;
  }

  const cronSecret = request.headers.get('X-Cron-Secret');
  return cronSecret === secret;
}

export async function POST(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const vapidPublic =
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;

  if (!vapidPublic || !vapidPrivate) {
    console.error('Missing VAPID keys');
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }

  webpush.setVapidDetails('mailto:support@journario.com', vapidPublic, vapidPrivate);

  try {
    console.log('[cron] send-task-notifications start');
    const usersSnapshot = await db.collection('users').get();

    for (const userDoc of usersSnapshot.docs) {
      const uid = userDoc.id;
      const userData = userDoc.data();
      const pushSubscriptions: PushSubscription[] = userData.pushSubscriptions || [];
      const timezone = userData.timezone || 'UTC';

      if (pushSubscriptions.length === 0) {
        continue;
      }

      const { dateStr: todayStr, timeStr: nowTimeStr } = getNowInTimezone(timezone);
      console.log(
        '[cron] user',
        uid,
        'tz',
        timezone,
        'subs',
        pushSubscriptions.length,
        'now',
        todayStr,
        nowTimeStr
      );

      const tasksSnapshot = await db
        .collection('users')
        .doc(uid)
        .collection('tasks')
        .where('completed', '==', false)
        .where('skipped', '==', false)
        .get();

      const notifications: {
        subscription: PushSubscription;
        title: string;
        body: string;
        data: Record<string, string>;
      }[] = [];

      for (const taskDoc of tasksSnapshot.docs) {
        const data = taskDoc.data() as TaskDoc;
        const dueDate = data.dueDate;
        const dueTime = data.dueTime;

        if (!dueDate || !dueTime) continue;

        const dueDateTimestamp = dueDate instanceof admin.firestore.Timestamp ? dueDate : dueDate;
        const dueDateObj = dueDateTimestamp.toDate();
        const dueDateStr = getDateInTimezone(dueDateObj, timezone);

        const inWindow = isDueTimeInWindow(dueTime, nowTimeStr, todayStr, dueDateStr);
        if (!inWindow) continue;

        console.log('[cron] due task', {
          uid,
          taskId: taskDoc.id,
          title: data.title,
          dueDateStr,
          dueTime,
        });

        const [hour, min] = dueTime.split(':').map(Number);
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const ampm = hour < 12 ? 'AM' : 'PM';
        const displayTime = `${hour12}:${min.toString().padStart(2, '0')} ${ampm}`;

        const payload = {
          title: 'Task due',
          body: `${data.title} - due at ${displayTime}`,
          data: { taskId: taskDoc.id, type: 'task_due' },
        };

        for (const sub of pushSubscriptions) {
          notifications.push({
            subscription: sub,
            title: payload.title,
            body: payload.body,
            data: payload.data,
          });
        }
      }

      console.log('[cron] notifications to send for user', uid, notifications.length);

      const invalidEndpoints: string[] = [];

      for (const notif of notifications) {
        try {
          await webpush.sendNotification(
            notif.subscription,
            JSON.stringify({
              title: notif.title,
              body: notif.body,
              data: notif.data,
            })
          );
          console.log('[cron] sent notification', {
            uid,
            endpoint: notif.subscription.endpoint,
            data: notif.data,
          });
        } catch (err: unknown) {
          const status =
            err && typeof err === 'object' && 'statusCode' in err
              ? (err as { statusCode?: number }).statusCode
              : 0;
          if (status === 410 || status === 404) {
            invalidEndpoints.push(notif.subscription.endpoint);
          }
          console.error(`Web push failed for user ${uid}:`, err);
        }
      }

      if (invalidEndpoints.length > 0) {
        const updated = pushSubscriptions.filter(s => !invalidEndpoints.includes(s.endpoint));
        await db.collection('users').doc(uid).update({
          pushSubscriptions: updated,
          updatedAt: new Date(),
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cron send-task-notifications error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
