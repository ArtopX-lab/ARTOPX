/* ═══════════════════════════════════════════════════
   ARTOPX — Service Worker
   Cache-first · Offline complet
   Version : artopx-v4
   ═══════════════════════════════════════════════════ */
'use strict';

const CACHE     = 'artopx-v4';
const FALLBACK  = './index.html';

/* ── INSTALL : mise en cache initiale ── */
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll([
        './',
        './index.html',
        './manifest.json'
      ]))
      .then(() => self.skipWaiting())
      .catch(err => console.warn('[SW] Install partiel:', err))
  );
});

/* ── ACTIVATE : purge anciens caches ── */
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* ── FETCH : cache-first ── */
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      /* Ressource en cache → servir directement */
      if(cached) return cached;

      /* Pas en cache → réseau puis mise en cache */
      return fetch(e.request)
        .then(response => {
          if(!response || response.status !== 200 || response.type !== 'basic'){
            return response;
          }
          const toCache = response.clone();
          caches.open(CACHE).then(cache => cache.put(e.request, toCache));
          return response;
        })
        /* Hors ligne et pas en cache → page principale */
        .catch(() => caches.match(FALLBACK));
    })
  );
});
