import type { Timestamp } from 'firebase-admin/firestore';
import { timingSafeEqual } from 'node:crypto';

import { NextResponse } from 'next/server';

import { db } from '@/lib/firebase-admin';
import {
  REMINDER_WINDOW_MS,
  isReminderDue,
  reminderKey,
  reminderMessage,
  reminderTime,
  resolveDateOnlyHour,
  resolveLeadMinutes,
  resolveTimeZone,
} from '@/lib/taskReminders';
import { type StoredPushSubscription, configureWebPush, sendPush } from '@/lib/webPush';

export const dynamic = 'force-dynamic';

/**
 * Called by Cloud Scheduler every 30 minutes. Sends a Web Push reminder for
 * each open task whose reminder time fell within the last run window.
 */

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get('Authorization');
  const given = header?.startsWith('Bearer ') ? header.slice(7) : '';
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof (value as Timestamp).toDate === 'function') return (value as Timestamp).toDate();
  return null;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!configureWebPush()) {
    console.error('Web push is not configured (VAPID keys or base URL missing)');
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }

  const now = new Date();
  // Reminders fire at most a day before the due time, so a 3-day range of
  // due dates around now covers every time zone.
  const rangeStart = new Date(now.getTime() - 36 * 60 * 60 * 1000);
  const rangeEnd = new Date(now.getTime() + 36 * 60 * 60 * 1000 + REMINDER_WINDOW_MS);
  let sent = 0;

  try {
    const users = await db.collection('users').where('pushEnabled', '==', true).get();

    for (const userDoc of users.docs) {
      const user = userDoc.data();
      let subscriptions: StoredPushSubscription[] = Array.isArray(user.pushSubscriptions)
        ? user.pushSubscriptions
        : [];
      if (subscriptions.length === 0) continue;
      const timeZone = resolveTimeZone(user.timezone);
      const leadMinutes = resolveLeadMinutes(user.reminderLeadMinutes);
      const dateOnlyHour = resolveDateOnlyHour(user.dateOnlyReminderHour);

      const tasks = await userDoc.ref
        .collection('tasks')
        .where('dueDate', '>=', rangeStart)
        .where('dueDate', '<=', rangeEnd)
        .get();

      for (const taskDoc of tasks.docs) {
        const data = taskDoc.data();
        if (data.completed === true || data.skipped === true) continue;
        const dueDate = toDate(data.dueDate);
        if (!dueDate) continue;
        const task = {
          title: typeof data.title === 'string' ? data.title : '',
          dueDate,
          dueTime: typeof data.dueTime === 'string' ? data.dueTime : null,
        };
        const key = reminderKey(task);
        if (data.reminderSentFor === key) continue;
        if (!isReminderDue(reminderTime(task, timeZone, leadMinutes, dateOnlyHour), now)) continue;

        const message = reminderMessage(task, user.notificationLanguage);
        const results = await Promise.all(
          subscriptions.map(subscription =>
            sendPush(subscription, {
              ...message,
              data: { taskId: taskDoc.id, type: 'task_reminder' },
            })
          )
        );
        sent += results.filter(result => result === 'sent').length;
        const gone = new Set(
          subscriptions.filter((_, i) => results[i] === 'gone').map(s => s.endpoint)
        );

        await taskDoc.ref.update({ reminderSentFor: key });

        if (gone.size > 0) {
          subscriptions = subscriptions.filter(s => !gone.has(s.endpoint));
          await userDoc.ref.update({
            pushSubscriptions: subscriptions,
            pushEnabled: subscriptions.length > 0,
            updatedAt: new Date(),
          });
          if (subscriptions.length === 0) break;
        }
      }
    }

    return NextResponse.json({ success: true, sent });
  } catch (error) {
    console.error('Task reminder run failed:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
