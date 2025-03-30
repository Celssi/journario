importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

// Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyCDVDNf1E9LnJb8W0dIW7D1ulK6Ma1xc0U',
  authDomain: 'journario-61c28.firebaseapp.com',
  projectId: 'journario-61c28',
  storageBucket: 'journario-61c28.firebasestorage.app',
  messagingSenderId: '755799955870',
  appId: '1:755799955870:web:c3375637ff07725d341e8f',
  measurementId: 'G-VEZND7SKZT',
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage(payload => {
  console.log('Received background message:', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-192x192.png',
    data: payload.data,
    tag: payload.data?.taskId || 'default',
    renotify: true,
    actions: [
      {
        action: 'open',
        title: 'Open Task',
      },
      {
        action: 'complete',
        title: 'Mark as Complete',
      },
    ],
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle foreground messages
messaging.onMessage(payload => {
  console.log('Received foreground message:', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-192x192.png',
    data: payload.data,
    tag: payload.data?.taskId || 'default',
    renotify: true,
    actions: [
      {
        action: 'open',
        title: 'Open Task',
      },
      {
        action: 'complete',
        title: 'Mark as Complete',
      },
    ],
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener('notificationclick', event => {
  event.notification.close();

  if (event.action === 'open') {
    // Open the task in the app
    const taskId = event.notification.data?.taskId;
    if (taskId) {
      event.waitUntil(clients.openWindow(`/app/tasks/${taskId}`));
    }
  } else if (event.action === 'complete') {
    // Mark the task as complete
    const taskId = event.notification.data?.taskId;
    if (taskId) {
      // Send a message to the client to mark the task as complete
      event.waitUntil(
        clients.matchAll().then(clientList => {
          clientList.forEach(client => {
            client.postMessage({
              type: 'COMPLETE_TASK',
              taskId,
            });
          });
        })
      );
    }
  }
});
