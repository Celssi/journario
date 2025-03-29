"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkTaskNotifications = void 0;
const admin = require("firebase-admin");
const scheduler_1 = require("firebase-functions/v2/scheduler");
admin.initializeApp();
exports.checkTaskNotifications = (0, scheduler_1.onSchedule)({
    schedule: 'every 1 minutes',
    timeZone: 'UTC'
}, async (event) => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    // Get all users
    const usersSnapshot = await admin.firestore().collection('users').get();
    for (const userDoc of usersSnapshot.docs) {
        const userId = userDoc.id;
        // Get user's tasks
        const tasksSnapshot = await userDoc.ref.collection('tasks').get();
        for (const taskDoc of tasksSnapshot.docs) {
            const task = taskDoc.data();
            if (!task.notificationTime || task.completed)
                continue;
            // Parse notification time (format: "HH:mm")
            const [hours, minutes] = task.notificationTime.split(':').map(Number);
            // Check if it's time to send notification
            if (hours === currentHour && minutes === currentMinute) {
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
                        token: userDoc.data().fcmToken,
                    };
                    await admin.messaging().send(message);
                    console.log(`Notification sent for task ${taskDoc.id} to user ${userId}`);
                }
                catch (error) {
                    console.error(`Error sending notification for task ${taskDoc.id}:`, error);
                }
            }
        }
    }
});
//# sourceMappingURL=index.js.map