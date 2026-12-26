const CACHE_NAME = 'qadrant-web-v2027-1';
const APP_SHELL = [
    './',
    './index.html',
    './page.css',
    './calendar.js',
    './hammer.js',
    './manifest.webmanifest',
    './favicon.ico',
    './icons/apple-touch-icon.png',
    './icons/icon-192.png',
    './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            return cache.addAll(APP_SHELL);
        }).then(function () {
            return self.skipWaiting();
        })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(
                keys.filter(function (key) {
                    return key !== CACHE_NAME;
                }).map(function (key) {
                    return caches.delete(key);
                })
            );
        }).then(function () {
            return self.clients.claim();
        })
    );
});

self.addEventListener('fetch', function (event) {
    if (event.request.method !== 'GET') return;

    var url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    // Excluir endpoints de avisos de la app Android y secciones auxiliares
    if (
        url.pathname.indexOf('/news/') === 0 ||
        url.pathname.indexOf('/contador/') === 0 ||
        url.pathname.indexOf('/terms/') === 0
    ) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then(function (networkResponse) {
                if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                    var copy = networkResponse.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        cache.put(event.request, copy);
                    });
                }
                return networkResponse;
            })
            .catch(function () {
                return caches.match(event.request).then(function (cached) {
                    if (cached) return cached;
                    if (event.request.mode === 'navigate') {
                        return caches.match('./index.html');
                    }
                    return new Response('', { status: 503, statusText: 'Offline' });
                });
            })
    );
});
