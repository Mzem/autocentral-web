/**
 * Service worker: makes the site installable ("Ajouter à l'écran d'accueil")
 * and shows the notifications of the site admin. It does NOT cache anything:
 * every request falls through to the network untouched.
 */
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) =>
  event.waitUntil(self.clients.claim())
)
self.addEventListener('fetch', () => {
  // No-op fetch handler (required for installability) - network pass-through.
})

const pages = () =>
  self.clients.matchAll({ type: 'window', includeUncontrolled: true })

self.addEventListener('push', (event) => {
  const { title, body, url } = event.data ? event.data.json() : {}
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title || 'Autocentral', {
        body,
        icon: '/autocentral/favicon/favicon-196x196.png',
        data: { url: url || '/' }
      }),
      // The bell of the open pages is updated at once.
      pages().then((list) =>
        list.forEach((page) => page.postMessage('notification'))
      )
    ])
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data.url, self.location.origin).href
  event.waitUntil(
    pages().then(async (list) => {
      const page = list.find((client) => 'navigate' in client)
      if (!page) return self.clients.openWindow(url)
      await page.focus()
      // Refused for a page this worker does not control.
      return page.navigate(url).catch(() => self.clients.openWindow(url))
    })
  )
})
