'use client'

export type PushState =
  /** Can be turned on here. */
  | 'off'
  | 'on'
  /** Refused in the settings of the browser. */
  | 'blocked'
  /** iPhone / iPad: only once the site is on the home screen. */
  | 'install'
  | 'unsupported'

const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (/macintosh/i.test(navigator.userAgent) && 'ontouchend' in document)

const register = async (): Promise<ServiceWorkerRegistration> => {
  await navigator.serviceWorker.register('/sw.js')
  return navigator.serviceWorker.ready
}

const save = async (
  subscription: PushSubscription,
  authKey: string
): Promise<void> => {
  const res = await fetch('/api/notifications/subscriptions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-auth-key': authKey },
    body: JSON.stringify(subscription)
  })
  if (!res.ok) throw new Error(`Erreur ${res.status}`)
}

/** Also sends again a subscription the site may have lost. */
export async function readPushState(authKey: string): Promise<PushState> {
  if (
    !('serviceWorker' in navigator) ||
    !('PushManager' in window) ||
    !('Notification' in window)
  )
    return isIos() ? 'install' : 'unsupported'
  if (Notification.permission === 'denied') return 'blocked'
  const registration = await register()
  const subscription = await registration.pushManager.getSubscription()
  if (!subscription || Notification.permission !== 'granted') return 'off'
  await save(subscription, authKey)
  return 'on'
}

/** To call from a click: the browser asks its question. */
export async function turnPushOn(
  publicKey: string,
  authKey: string
): Promise<PushState> {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted')
    return permission === 'denied' ? 'blocked' : 'off'
  const { pushManager } = await register()
  // A subscription made with other keys would be refused.
  await (await pushManager.getSubscription())?.unsubscribe()
  const subscription = await pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: toBytes(publicKey)
  })
  await save(subscription, authKey)
  return 'on'
}

export async function turnPushOff(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.getRegistration()
  const subscription = await registration?.pushManager?.getSubscription()
  if (!subscription) return
  const { endpoint } = subscription
  await subscription.unsubscribe()
  await fetch('/api/notifications/subscriptions', {
    method: 'DELETE',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ endpoint })
  })
}

function toBytes(base64Url: string): Uint8Array {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
}
