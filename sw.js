// Minimaler Service Worker: macht das Kochbuch installierbar (Startbildschirm + Teilen-Menü auf Android).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
