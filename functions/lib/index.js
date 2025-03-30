"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkTaskNotifications = void 0;
const scheduler_1 = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");
const date_fns_tz_1 = require("date-fns-tz");
admin.initializeApp();
exports.checkTaskNotifications = (0, scheduler_1.onSchedule)({
    schedule: 'every 1 minutes',
    timeZone: 'UTC'
}, async (event) => {
    const now = new Date();
    const currentHour = now.getHours().toString().padStart(2, '0');
    const currentMinute = now.getMinutes().toString().padStart(2, '0');
    const currentTime = `${currentHour}:${currentMinute}`;
    console.log('Checking notifications for time:', currentTime);
    try {
        // Get all users
        const usersSnapshot = await admin.firestore().collection('users').get();
        console.log(`Found ${usersSnapshot.size} users`);
        for (const userDoc of usersSnapshot.docs) {
            const userData = userDoc.data();
            const userId = userDoc.id;
            console.log(`Processing user ${userId}`);
            console.log('User data:', userData);
            console.log('FCM tokens:', userData.fcmTokens);
            // Skip if user has no FCM tokens
            if (!userData.fcmTokens || userData.fcmTokens.length === 0) {
                console.log(`User ${userId} has no FCM tokens, skipping`);
                continue;
            }
            // Get user's timezone
            const userTimezone = userData.timezone || 'UTC';
            console.log(`User ${userId} timezone:`, userTimezone);
            // Get current time in user's timezone
            const userTimeStr = (0, date_fns_tz_1.formatInTimeZone)(now, userTimezone, 'HH:mm');
            console.log(`User ${userId} current time:`, userTimeStr);
            // Get all tasks for this user
            const tasksSnapshot = await admin.firestore()
                .collection('users')
                .doc(userId)
                .collection('tasks')
                .get();
            console.log(`Found ${tasksSnapshot.size} tasks for user ${userId}`);
            // Filter tasks that have notification time and haven't been sent today
            const tasksToProcess = tasksSnapshot.docs.filter(doc => {
                const task = doc.data();
                const lastNotificationSent = task.lastNotificationSent ? new Date(task.lastNotificationSent) : null;
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return task.notificationTime &&
                    (!lastNotificationSent || lastNotificationSent < today);
            });
            console.log(`Found ${tasksToProcess.length} tasks to process for user ${userId}`);
            for (const taskDoc of tasksToProcess) {
                const task = taskDoc.data();
                const taskId = taskDoc.id;
                // Parse task notification time
                const [taskHours, taskMinutes] = task.notificationTime.split(':').map(Number);
                const [userHours, userMinutes] = userTimeStr.split(':').map(Number);
                // Check if it's time to send notification (within 1 minute window)
                const isSameHour = taskHours === userHours;
                const isSameMinute = taskMinutes === userMinutes;
                const isOneMinuteBefore = taskHours === userHours && taskMinutes === userMinutes + 1;
                const isOneMinuteAfter = taskHours === userHours && taskMinutes === userMinutes - 1;
                console.log(`Time comparison for task ${taskId}:`, {
                    taskTime: task.notificationTime,
                    userTime: userTimeStr,
                    isSameHour,
                    isSameMinute,
                    isOneMinuteBefore,
                    isOneMinuteAfter
                });
                if (isSameHour && (isSameMinute || isOneMinuteBefore || isOneMinuteAfter)) {
                    console.log(`Sending notification for task ${taskId} to user ${userId}`);
                    // Get all valid tokens (both PWA and browser)
                    const validTokens = userData.fcmTokens
                        .filter((device) => device.deviceType === 'pwa' || device.deviceType === 'browser')
                        .map((device) => device.token);
                    if (validTokens.length === 0) {
                        console.log(`No valid tokens found for user ${userId}, skipping notification`);
                        continue;
                    }
                    console.log(`Found ${validTokens.length} valid tokens for user ${userId}`);
                    const message = {
                        notification: {
                            title: task.title,
                            body: task.description || 'Task reminder',
                        },
                        data: {
                            taskId,
                            type: 'task_reminder',
                            title: task.title,
                            body: task.description || 'Task reminder',
                        },
                        webpush: {
                            notification: {
                                icon: '/icons/icon-192x192.png',
                            },
                        },
                        tokens: validTokens,
                    };
                    try {
                        const response = await admin.messaging().sendEachForMulticast(message);
                        console.log('Successfully sent notification:', response);
                        // Log detailed error information if any
                        const failedTokens = [];
                        response.responses.forEach((resp, idx) => {
                            var _a, _b, _c;
                            if (!resp.success) {
                                console.error(`Failed to send notification to token ${idx}:`, {
                                    error: resp.error,
                                    code: (_a = resp.error) === null || _a === void 0 ? void 0 : _a.code,
                                    message: (_b = resp.error) === null || _b === void 0 ? void 0 : _b.message,
                                    stack: (_c = resp.error) === null || _c === void 0 ? void 0 : _c.stack
                                });
                                failedTokens.push(validTokens[idx]);
                            }
                        });
                        // Remove failed tokens from user's FCM tokens
                        if (failedTokens.length > 0) {
                            const userDoc = await admin.firestore().collection('users').doc(userId).get();
                            if (userDoc.exists) {
                                const userData = userDoc.data();
                                const currentTokens = (userData === null || userData === void 0 ? void 0 : userData.fcmTokens) || [];
                                const updatedTokens = currentTokens.filter(((device) => !failedTokens.includes(device.token)));
                                await userDoc.ref.update({
                                    fcmTokens: updatedTokens
                                });
                                console.log(`Removed ${failedTokens.length} invalid tokens for user ${userId}`);
                            }
                        }
                        // Update lastNotificationSent timestamp
                        await taskDoc.ref.update({
                            lastNotificationSent: admin.firestore.FieldValue.serverTimestamp(),
                        });
                    }
                    catch (error) {
                        console.error('Error sending notification:', {
                            error,
                            code: error === null || error === void 0 ? void 0 : error.code,
                            message: error === null || error === void 0 ? void 0 : error.message,
                            stack: error === null || error === void 0 ? void 0 : error.stack
                        });
                    }
                }
            }
        }
        console.log('Finished checking notifications');
    }
    catch (error) {
        console.error('Error in checkTaskNotifications:', error);
        throw error;
    }
});
//# sourceMappingURL=index.js.map