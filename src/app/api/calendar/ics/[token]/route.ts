import type { Timestamp } from 'firebase-admin/firestore';

import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/firebase-admin';
import { type FeedTask, type UnscheduledFeedTask, buildTasksCalendar } from '@/lib/icalFeed';
import { RATE_LIMITS, rateLimitMiddleware } from '@/lib/rateLimit';
import { getRequestBaseUrl } from '@/lib/requestBaseUrl';

export const dynamic = 'force-dynamic';

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,64}$/;

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof (value as Timestamp).toDate === 'function') return (value as Timestamp).toDate();
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

/** Public subscription feed; the unguessable token in the URL is the credential. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const rateLimitResponse = rateLimitMiddleware(request, RATE_LIMITS.webhook);
  if (rateLimitResponse) return rateLimitResponse;

  const token = (await params).token.replace(/\.ics$/i, '');
  if (!TOKEN_PATTERN.test(token)) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    const feedDoc = await db.collection('calendarFeeds').doc(token).get();
    const uid = feedDoc.data()?.uid;
    if (!feedDoc.exists || typeof uid !== 'string') {
      return new NextResponse('Not found', { status: 404 });
    }

    const userRef = db.collection('users').doc(uid);
    const [userDoc, tasksSnap] = await Promise.all([
      userRef.get(),
      userRef.collection('tasks').where('completed', '==', false).get(),
    ]);
    const user = userDoc.data();
    // The link was replaced or turned off.
    if (user?.calendarFeedToken !== token) {
      return new NextResponse('Not found', { status: 404 });
    }

    const tasks: FeedTask[] = [];
    const unscheduledTasks: UnscheduledFeedTask[] = [];
    for (const doc of tasksSnap.docs) {
      const data = doc.data();
      if (data.skipped === true) continue;
      const title = typeof data.title === 'string' && data.title ? data.title : 'Task';
      const dueDate = toDate(data.dueDate);
      if (!dueDate) {
        unscheduledTasks.push({ id: doc.id, title });
        continue;
      }
      tasks.push({
        id: doc.id,
        title,
        description: typeof data.description === 'string' ? data.description : null,
        dueDate,
        dueTime: typeof data.dueTime === 'string' ? data.dueTime : null,
        updatedAt: toDate(data.updatedAt),
      });
    }

    const body = buildTasksCalendar(tasks, {
      calendarName: 'Journario',
      timeZone: typeof user?.timezone === 'string' ? user.timezone : null,
      baseUrl: getRequestBaseUrl(request),
      unscheduledTasks,
      language: user?.notificationLanguage === 'en' ? 'en' : 'fi',
    });

    return new NextResponse(body, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'inline; filename="journario-tasks.ics"',
        'Cache-Control': 'private, max-age=300',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (error) {
    console.error('Calendar feed error:', error);
    return new NextResponse('Server error', { status: 500 });
  }
}
