"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkTaskNotifications = void 0;
const date_fns_tz_1 = require("date-fns-tz");
const admin = require("firebase-admin");
const scheduler_1 = require("firebase-functions/v2/scheduler");
admin.initializeApp();
exports.checkTaskNotifications = (0, scheduler_1.onSchedule)({
    schedule: 'every 1 minutes',
    timeZone: 'UTC',
}, async (event) => {
    const now = new Date();
    // For logging purposes only, we'll keep UTC time
    const utcHour = now.getUTCHours().toString().padStart(2, '0');
    const utcMinute = now.getUTCMinutes().toString().padStart(2, '0');
    const utcTime = `${utcHour}:${utcMinute}`;
    console.log(`Starting notification check at UTC time: ${utcTime}`);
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
            try {
                const userTimeStr = (0, date_fns_tz_1.formatInTimeZone)(now, userTimezone, 'HH:mm');
                console.log(`Current time in user timezone (${userTimezone}): ${userTimeStr}`);
                // Get all tasks for this user
                const tasksSnapshot = await admin
                    .firestore()
                    .collection('users')
                    .doc(userId)
                    .collection('tasks')
                    .get();
                console.log(`Found ${tasksSnapshot.size} tasks for user ${userId}`);
                // Filter tasks that have notification time and haven't been sent today
                const tasksToProcess = tasksSnapshot.docs.filter(doc => {
                    const task = doc.data();
                    // Skip if task doesn't have notification time
                    if (!task.notificationTime)
                        return false;
                    // Convert last notification sent to user's timezone for "today" check
                    if (task.lastNotificationSent) {
                        try {
                            const lastSentDate = new Date(task.lastNotificationSent);
                            // Check if date is valid before formatting
                            if (!isNaN(lastSentDate.getTime())) {
                                // Format in user timezone to get the correct date
                                const lastSentDateStr = (0, date_fns_tz_1.formatInTimeZone)(lastSentDate, userTimezone, 'yyyy-MM-dd');
                                const todayDateStr = (0, date_fns_tz_1.formatInTimeZone)(now, userTimezone, 'yyyy-MM-dd');
                                // If the dates match, notification was already sent today in user's timezone
                                if (lastSentDateStr === todayDateStr) {
                                    console.log(`Notification already sent today (${todayDateStr}) for task: ${task.title}`);
                                    return false;
                                }
                            }
                            else {
                                console.log(`Invalid lastNotificationSent date for task: ${task.title}`);
                            }
                        }
                        catch (error) {
                            console.error('Error parsing lastNotificationSent date:', error);
                            // Continue processing the task even if there's an error with the date
                        }
                    }
                    // Don't send notifications for skipped or completed tasks
                    return !task.skipped && !task.completed;
                });
                console.log(`Found ${tasksToProcess.length} tasks to process for user ${userId}`);
                // Extract user's current hours and minutes in their timezone
                const [userHours, userMinutes] = userTimeStr.split(':').map(Number);
                // Process each task
                for (const taskDoc of tasksToProcess) {
                    const task = taskDoc.data();
                    const taskId = taskDoc.id;
                    // Validate task notification time format (should be HH:MM)
                    if (!task.notificationTime || !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(task.notificationTime)) {
                        console.log(`Invalid notification time format for task ${taskId}: ${task.notificationTime}`);
                        continue;
                    }
                    // Parse task notification time
                    const [taskHours, taskMinutes] = task.notificationTime.split(':').map(Number);
                    // Check if it's time to send notification within a window
                    // 1. If the time matches (same or within 1 minute before/after)
                    const isSameHour = taskHours === userHours;
                    const isSameMinute = taskMinutes === userMinutes;
                    const isOneMinuteBefore = isSameHour && taskMinutes === userMinutes + 1;
                    const isOneMinuteAfter = isSameHour && taskMinutes === userMinutes - 1;
                    // 2. Handle edge cases for hour changes
                    const isEndOfHour = userMinutes === 59 && taskMinutes === 0 && taskHours === (userHours + 1) % 24;
                    const isStartOfHour = userMinutes === 0 && taskMinutes === 59 && userHours === (taskHours + 1) % 24;
                    // 3. Allow notifications within a window of time after the scheduled time (up to 30 minutes)
                    let isWithinLateWindow = false;
                    // Convert user time and task time to minutes since midnight for easier comparison
                    const userTotalMinutes = userHours * 60 + userMinutes;
                    const taskTotalMinutes = taskHours * 60 + taskMinutes;
                    // Check if current time is within 30 minutes after the scheduled time
                    const lateWindowMinutes = 30; // Send notifications up to 30 minutes late
                    const minutesSinceScheduled = userTotalMinutes - taskTotalMinutes;
                    // Handle day boundary (e.g., task at 23:50, now is 00:10)
                    let adjustedMinutesSinceScheduled = minutesSinceScheduled;
                    if (minutesSinceScheduled < -23 * 60) { // More than 23 hours negative means we're likely past midnight
                        adjustedMinutesSinceScheduled = minutesSinceScheduled + 24 * 60;
                    }
                    isWithinLateWindow = adjustedMinutesSinceScheduled > 0 && adjustedMinutesSinceScheduled <= lateWindowMinutes;
                    const shouldSend = isSameHour && (isSameMinute || isOneMinuteBefore || isOneMinuteAfter) ||
                        isEndOfHour || isStartOfHour || isWithinLateWindow;
                    console.log(`Time comparison for task ${taskId}:`, {
                        taskTime: task.notificationTime,
                        userTime: userTimeStr,
                        shouldSend,
                        minutesSinceScheduled: adjustedMinutesSinceScheduled,
                        isWithinLateWindow
                    });
                    if (shouldSend) {
                        console.log(`Sending notification for task ${taskId} to user ${userId}`);
                        // Get only PWA tokens, excluding browser tokens
                        const validTokens = userData.fcmTokens
                            .filter((device) => device.deviceType === 'pwa')
                            .map((device) => device.token);
                        if (validTokens.length === 0) {
                            console.log(`No valid PWA tokens found for user ${userId}, skipping notification`);
                            continue;
                        }
                        console.log(`Found ${validTokens.length} valid PWA tokens for user ${userId}`);
                        const message = {
                            notification: {
                                title: task.title,
                            },
                            data: {
                                taskId,
                                type: 'task_reminder',
                                title: task.title,
                                body: task.description || 'Task reminder',
                            },
                            webpush: {
                                notification: {
                                    icon: '/icons/bell.png',
                                    badge: '/favicon.ico',
                                },
                            },
                            tokens: validTokens,
                        };
                        try {
                            const response = await admin.messaging().sendEachForMulticast(message);
                            console.log('Successfully sent notification:', response);
                            // Update lastNotificationSent timestamp immediately
                            console.log(`Updating lastNotificationSent timestamp for task ${taskId} to now`);
                            await taskDoc.ref.update({
                                lastNotificationSent: admin.firestore.FieldValue.serverTimestamp(),
                            });
                            // Log detailed error information if any
                            const failedTokens = [];
                            response.responses.forEach((resp, idx) => {
                                var _a, _b, _c;
                                if (!resp.success) {
                                    console.error(`Failed to send notification to token ${idx}:`, {
                                        error: resp.error,
                                        code: (_a = resp.error) === null || _a === void 0 ? void 0 : _a.code,
                                        message: (_b = resp.error) === null || _b === void 0 ? void 0 : _b.message,
                                        stack: (_c = resp.error) === null || _c === void 0 ? void 0 : _c.stack,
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
                                        fcmTokens: updatedTokens,
                                    });
                                    console.log(`Removed ${failedTokens.length} invalid tokens for user ${userId}`);
                                }
                            }
                        }
                        catch (error) {
                            console.error('Error sending notification:', {
                                error,
                                code: error === null || error === void 0 ? void 0 : error.code,
                                message: error === null || error === void 0 ? void 0 : error.message,
                                stack: error === null || error === void 0 ? void 0 : error.stack,
                            });
                        }
                    }
                }
            }
            catch (error) {
                console.error(`Error processing user ${userId} with timezone ${userTimezone}:`, error);
                // Continue with the next user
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