"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkTaskNotifications = void 0;
const admin = require("firebase-admin");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const date_fns_tz_1 = require("date-fns-tz");
admin.initializeApp();
exports.checkTaskNotifications = (0, scheduler_1.onSchedule)({
    schedule: 'every 1 minutes',
    timeZone: 'UTC'
}, async (event) => {
    console.log('Function started at:', new Date().toISOString());
    const now = new Date();
    console.log(`Current UTC time: ${now.toISOString()}`);
    try {
        // Get all users
        const usersSnapshot = await admin.firestore().collection('users').get();
        console.log(`Found ${usersSnapshot.size} users`);
        for (const userDoc of usersSnapshot.docs) {
            const userId = userDoc.id;
            const userData = userDoc.data();
            console.log(`Processing user ${userId}`);
            console.log('User FCM token:', userData.fcmToken);
            if (!userData.fcmToken) {
                console.log(`No FCM token found for user ${userId}, skipping...`);
                continue;
            }
            // Get user's timezone (default to UTC if not set)
            const userTimezone = userData.timezone || 'UTC';
            console.log(`User timezone: ${userTimezone}`);
            console.log('User data:', userData);
            // Get user's tasks
            const tasksSnapshot = await userDoc.ref.collection('tasks').get();
            console.log(`Found ${tasksSnapshot.size} tasks for user ${userId}`);
            for (const taskDoc of tasksSnapshot.docs) {
                const task = taskDoc.data();
                console.log(`Processing task ${taskDoc.id}:`, task);
                if (!task.notificationTime || task.completed) {
                    console.log(`Skipping task ${taskDoc.id}: ${!task.notificationTime ? 'no notification time' : 'completed'}`);
                    continue;
                }
                // Parse notification time (format: "HH:mm")
                const [hours, minutes] = task.notificationTime.split(':').map(Number);
                console.log(`Task ${taskDoc.id} notification time: ${hours}:${minutes}`);
                // Get current time in user's timezone
                const userTimeStr = (0, date_fns_tz_1.formatInTimeZone)(now, userTimezone, 'HH:mm');
                const [userHour, userMinute] = userTimeStr.split(':').map(Number);
                console.log(`User's local time: ${userHour}:${userMinute}`);
                console.log(`Raw time string: ${userTimeStr}`);
                // Check if it's time to send notification (within 1 minute window)
                const isSameHour = hours === userHour;
                const isSameMinute = minutes === userMinute;
                const isOneMinuteBefore = hours === userHour && minutes === userMinute + 1;
                const isOneMinuteAfter = hours === userHour && minutes === userMinute - 1;
                console.log(`Time comparison: isSameHour=${isSameHour}, isSameMinute=${isSameMinute}, isOneMinuteBefore=${isOneMinuteBefore}, isOneMinuteAfter=${isOneMinuteAfter}`);
                if (isSameHour && (isSameMinute || isOneMinuteBefore || isOneMinuteAfter)) {
                    try {
                        // Send notification
                        const message = {
                            notification: {
                                title: 'Task Reminder',
                                body: task.title,
                            },
                            data: {
                                taskId: taskDoc.id,
                                type: 'task',
                            },
                            token: userData.fcmToken,
                        };
                        console.log('Sending notification with message:', message);
                        const response = await admin.messaging().send(message);
                        console.log(`Successfully sent notification for task ${taskDoc.id} to user ${userId}. Response:`, response);
                    }
                    catch (error) {
                        console.error(`Error sending notification for task ${taskDoc.id}:`, error);
                        // Log more details about the error
                        if (error instanceof Error) {
                            console.error('Error name:', error.name);
                            console.error('Error message:', error.message);
                            console.error('Error stack:', error.stack);
                        }
                    }
                }
                else {
                    console.log(`Not time to send notification for task ${taskDoc.id}. User's local time: ${userHour}:${userMinute}, Task time: ${hours}:${minutes}`);
                }
            }
        }
    }
    catch (error) {
        console.error('Error in main function:', error);
        if (error instanceof Error) {
            console.error('Error name:', error.name);
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
        }
    }
    console.log('Function completed at:', new Date().toISOString());
});
//# sourceMappingURL=index.js.map