/* DisciplineOS Service Worker v1.0 */

const CACHE_NAME = 'discipline-os-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json'
];

// ── Install: cache all assets ──────────────────────────────────────────────
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// ── Activate: clean old caches ─────────────────────────────────────────────
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ── Fetch: serve from cache ────────────────────────────────────────────────
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});

// ── Notification click handler ─────────────────────────────────────────────
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const action = e.action;

  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      // Focus existing window
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'NOTIFICATION_ACTION', action, taskId: e.notification.data?.taskId });
          return;
        }
      }
      // Open new window
      return self.clients.openWindow('./');
    })
  );
});

// ── Message handler: schedule alarms from main thread ─────────────────────
self.addEventListener('message', e => {
  if (e.data?.type === 'SCHEDULE_CHECK') {
    performScheduleCheck(e.data.tasks, e.data.now);
  }
  if (e.data?.type === 'PING') {
    e.ports[0]?.postMessage({ type: 'PONG' });
  }
});

function performScheduleCheck(tasks, now) {
  if (!tasks || !now) return;
  const currentMinutes = Math.floor(now / 60000) % (24 * 60);
  const h = Math.floor(currentMinutes / 60);
  const m = currentMinutes % 60;

  for (const task of tasks) {
    const [sh, sm] = task.startTime.split(':').map(Number);
    if (sh === h && sm === m && !task.completed) {
      self.registration.showNotification(`⏰ ${task.title}`, {
        body: task.description,
        icon: './icon-192.png',
        badge: './icon-192.png',
        vibrate: [300, 100, 300, 100, 300],
        requireInteraction: true,
        tag: `task-${task.id}`,
        data: { taskId: task.id },
        actions: [
          { action: 'complete', title: '✅ Mark Complete' },
          { action: 'snooze', title: '⏭ View App' }
        ]
      });
    }
  }
}