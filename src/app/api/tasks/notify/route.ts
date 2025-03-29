import { getMessaging } from 'firebase-admin/messaging';

import { NextResponse } from 'next/server';

import { db } from '@/lib/firebase-admin';

export async function POST(request: Request) {
  try {
    const { taskId, userId } = await request.json();

    // Get task details
    const taskDoc = await db.collection('users').doc(userId).collection('tasks').doc(taskId).get();
    const task = taskDoc.data();

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Get user's FCM token
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();
    const fcmToken = userData?.fcmToken;

    if (!fcmToken) {
      return NextResponse.json({ error: 'User has no FCM token' }, { status: 400 });
    }

    // Send notification
    const message = {
      notification: {
        title: 'Task Reminder',
        body: task.title,
      },
      data: {
        taskId,
        type: 'task',
      },
      token: fcmToken,
    };

    const messaging = getMessaging();
    await messaging.send(message);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending notification:', error);
    return NextResponse.json({ error: 'Failed to send notification' }, { status: 500 });
  }
}
