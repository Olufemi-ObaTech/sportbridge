/**
 * SportBridge Service Worker
 * Cache-first for static assets, network-first for API calls.
 */

const CACHE_NAME = 'sportbridge-v1'

// Assets to pre-cache on install
const PRECACHE = [
  '/',
  '/manifest.json',
]

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE))
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip Supabase API requests — always network
  if (url.hostname.includes('supabase.co')) return

  // Skip non-GET requests
  if (request.method !== 'GET') return

  // For navigation requests: network-first, fallback to cached index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match('/').then((cached) => cached ?? fetch(request))
      )
    )
    return
  }

  // For static assets (/assets/*): cache-first
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/img/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          }
          return response
        })
      })
    )
    return
  }

  // Everything else: network-first
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  )
})

// ─── Push notifications ───────────────────────────────────────────────────────
// Handles Web Push messages sent by the Laravel backend via WebPushChannel.
// The notification payload follows the WebPushNotification JSON structure.
self.addEventListener('push', (event) => {
  if (!event.data) return

  let payload
  try {
    payload = event.data.json()
  } catch {
    // Plain-text fallback
    payload = { title: 'SportBridge', body: event.data.text() }
  }

  const title   = payload.title   || 'SportBridge'
  const options = {
    body:    payload.body    || payload.message || '',
    icon:    payload.icon    || '/img/logo-mark.svg',
    badge:   payload.badge   || '/img/logo-mark.svg',
    data:    payload.data    || payload.url || '/',
    tag:     payload.tag     || 'sportbridge-notification',
    renotify: true,
  }

  event.waitUntil(
    self.registration.showNotification(title, options)
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (typeof event.notification.data === 'string')
    ? event.notification.data
    : event.notification.data?.url || '/'

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url === url && 'focus' in client) return client.focus()
      }
      if (clients.openWindow) return clients.openWindow(url)
    })
  )
})
