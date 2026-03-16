/// <reference lib="webworker" />

const CACHE_NAME = 'suntrack-pro-v3';
const OFFLINE_URL = '/offline.html';

// Assets to cache immediately on install
const PRECACHE_ASSETS = [
  '/',
  '/manifest.json',
  '/logo.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/offline.html'
];

// API responses to cache for offline use
const CACHEABLE_APIS = [
  '/api/sun-position',
  '/api/weather',
  '/api/moon',
  '/api/aurora',
  '/api/stars',
  '/api/shadows',
  '/api/tides',
  '/api/eclipses',
  '/api/photo-calc',
  '/api/timelapse',
  '/api/air-quality',
  '/api/flash-calc'
];

// Install event - precache essential assets
self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    })
  );
  // Force the waiting service worker to become active
  (self as any).skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  // Take control of all pages immediately
  (self as any).clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event: FetchEvent) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // For API requests - use network first, fallback to cache
  if (CACHEABLE_APIS.some(api => url.pathname.startsWith(api))) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Clone the response to cache it
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
          return response;
        })
        .catch(() => {
          // If network fails, try cache
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              // Add offline indicator header
              const headers = new Headers(cachedResponse.headers);
              headers.set('X-Offline-Cache', 'true');
              return new Response(cachedResponse.body, {
                status: cachedResponse.status,
                statusText: cachedResponse.statusText,
                headers
              });
            }
            // Return error JSON if no cache available
            return new Response(
              JSON.stringify({ 
                error: 'offline', 
                message: 'Нет подключения к сети. Данные недоступны.' 
              }),
              { 
                status: 503,
                headers: { 'Content-Type': 'application/json' }
              }
            );
          });
        })
    );
    return;
  }

  // For navigation requests - use network first, fallback to offline page
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .catch(() => {
          return caches.match(OFFLINE_URL) || caches.match('/');
        })
    );
    return;
  }

  // For static assets - use cache first, fallback to network
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Update cache in background
        fetch(request).then((response) => {
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, response);
          });
        });
        return cachedResponse;
      }

      return fetch(request).then((response) => {
        // Cache successful responses
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return response;
      });
    })
  );
});

// Background sync for offline calculations
self.addEventListener('sync', (event: any) => {
  if (event.tag === 'sync-calculations') {
    event.waitUntil(syncCalculations());
  }
});

async function syncCalculations() {
  // Sync pending calculations when back online
  const pendingCalculations = await getPendingCalculations();
  for (const calc of pendingCalculations) {
    try {
      await fetch(calc.url, calc.options);
      await removePendingCalculation(calc.id);
    } catch (error) {
      console.error('Failed to sync calculation:', error);
    }
  }
}

async function getPendingCalculations() {
  // Would use IndexedDB in production
  return [];
}

async function removePendingCalculation(id: string) {
  // Would use IndexedDB in production
}

// Push notifications
self.addEventListener('push', (event: PushEvent) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body || 'Новое уведомление от SunTrack Pro',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-96.png',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/'
    },
    actions: data.actions || []
  };

  event.waitUntil(
    (self as any).registration.showNotification(data.title || 'SunTrack Pro', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close();

  event.waitUntil(
    (self as any).clients.matchAll({ type: 'window' }).then((clientList: any[]) => {
      // If a window is already open, focus it
      for (const client of clientList) {
        if (client.url === event.notification.data.url && 'focus' in client) {
          return client.focus();
        }
      }
      // Otherwise, open a new window
      if ((self as any).clients.openWindow) {
        return (self as any).clients.openWindow(event.notification.data.url);
      }
    })
  );
});

// Export for TypeScript
declare const self: ServiceWorkerGlobalScope;

interface ExtendableEvent extends Event {
  waitUntil(fn: Promise<any>): void;
}

interface FetchEvent extends Event {
  request: Request;
  respondWith(response: Promise<Response> | Response): void;
}

interface PushEvent extends Event {
  data: {
    json(): any;
  } | null;
}

interface NotificationEvent extends Event {
  notification: Notification & { data: { url: string } };
}
