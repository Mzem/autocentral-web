'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowUpFromBracket,
  faBell,
  faXmark
} from '@fortawesome/free-solid-svg-icons'
import {
  readPushState,
  turnPushOff,
  turnPushOn,
  type PushState
} from '../../_lib/push'
import { AD_REVIEWED_EVENT } from '../../_lib/submittedAd'
import { useMerchantKey } from '../../_lib/useMerchantKey'

type Notifications = {
  notifications: {
    id: number
    title: string
    body?: string
    url?: string
    createdAt: string
    isRead: boolean
  }[]
  unread: number
  pendingAds: number
  /** Absent: push notifications are not configured. */
  pushKey?: string
}

const REFRESH_MS = 60 * 1000
const LATER_KEY = 'ac_push_later'
const LATER_MS = 7 * 24 * 3600 * 1000

const date = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit'
})

/** Bell of the header: only for the site admin, whose key the API accepts. */
export default function NotificationBell({
  onShown
}: {
  /** Tells the header what to show; undefined until the API has answered. */
  onShown: (isShown?: boolean) => void
}) {
  const { key } = useMerchantKey()
  const path = usePathname()
  const [data, setData] = useState<Notifications | null>(null)
  const [checkedKey, setCheckedKey] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [push, setPush] = useState<PushState>()
  const [isAsking, setIsAsking] = useState(false)
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    if (!key) return
    try {
      const res = await fetch('/api/notifications', {
        headers: { 'x-auth-key': key }
      })
      if (res.ok) setData(await res.json())
      // Another seller's account: no bell.
      else if (res.status === 401 || res.status === 403) setData(null)
    } catch {
      // Offline: what is shown stays.
    }
    setCheckedKey(key)
  }, [key])

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') void load()
    }
    refresh()
    const timer = setInterval(refresh, REFRESH_MS)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener(AD_REVIEWED_EVENT, refresh)
    navigator.serviceWorker?.addEventListener('message', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener(AD_REVIEWED_EVENT, refresh)
      navigator.serviceWorker?.removeEventListener('message', refresh)
    }
  }, [load])

  // Logged out: this browser no longer gets the notifications.
  const hadKey = useRef(false)
  useEffect(() => {
    if (!key && hadKey.current) {
      setData(null)
      setIsOpen(false)
      setPush(undefined)
      void turnPushOff().catch(() => {})
    }
    hadKey.current = !!key
  }, [key])

  const pushKey = data?.pushKey
  useEffect(() => {
    if (!key || !pushKey) return
    readPushState(key)
      .then((state) => {
        setPush(state)
        const later = Number(localStorage.getItem(LATER_KEY) || 0)
        setIsAsking(
          (state === 'off' || state === 'install') && Date.now() > later
        )
      })
      .catch(() => setPush('off'))
  }, [key, pushKey])

  useEffect(() => setIsOpen(false), [path])
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen])

  const isShown = key === checkedKey || data ? !!key && !!data : undefined
  useEffect(() => onShown(isShown), [isShown, onShown])

  if (!key || !data) return null

  const count = data.unread || data.pendingAds
  const open = () => {
    setMessage('')
    setIsOpen(!isOpen)
    if (isOpen || data.unread === 0) return
    // The lines stay highlighted until the next refresh.
    setData({ ...data, unread: 0 })
    void fetch('/api/notifications/read', {
      method: 'POST',
      headers: { 'x-auth-key': key }
    }).catch(() => {})
  }
  const later = () => {
    localStorage.setItem(LATER_KEY, String(Date.now() + LATER_MS))
    setIsAsking(false)
  }
  const turnOn = async () => {
    if (!pushKey) return
    try {
      const state = await turnPushOn(pushKey, key)
      setPush(state)
      setIsAsking(false)
      setMessage(
        state === 'on' ? 'Notifications activées sur cet appareil.' : ''
      )
    } catch (e) {
      alert(`Activation impossible : ${(e as Error).message}`)
    }
  }
  const turnOff = async () => {
    await turnPushOff().catch(() => {})
    later()
    setPush('off')
    setMessage('')
  }
  const test = async () => {
    const res = await fetch('/api/notifications/test', {
      method: 'POST',
      headers: { 'x-auth-key': key }
    }).catch(() => null)
    setMessage(res?.ok ? 'Notification envoyée.' : "Échec de l'envoi.")
    void load()
  }

  return (
    <>
      <button
        type='button'
        onClick={open}
        aria-expanded={isOpen}
        aria-label={count ? `Notifications : ${count} à voir` : 'Notifications'}
        className='relative shrink-0 rounded-lg p-2 text-white/75 transition-colors hover:bg-white/5 hover:text-white'
      >
        <FontAwesomeIcon
          icon={faBell}
          className='block h-4 w-4 md:h-5 md:w-5'
        />
        {count > 0 && (
          <span className='absolute right-0 top-0 min-w-[1rem] rounded-full bg-danger px-1 text-center text-[0.62rem] font-bold leading-4 text-white'>
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {/* In <body>: the blur of the header would hold the fixed elements. */}
      {isOpen &&
        createPortal(
          <div
            className='fixed inset-0 z-[55]'
            onClick={() => setIsOpen(false)}
          >
            <section
              aria-label='Notifications'
              onClick={(e) => e.stopPropagation()}
              className='absolute inset-x-2 top-[3.75rem] flex max-h-[75vh] flex-col overflow-hidden rounded-xl bg-white text-ink-950 shadow-2xl sm:left-auto sm:w-96 lg:right-6 lg:top-[4.25rem]'
            >
              <div className='flex items-center justify-between border-b border-ink-100 px-4 py-3'>
                <h2 className='font-sans text-base font-bold'>Notifications</h2>
                <button
                  type='button'
                  onClick={() => setIsOpen(false)}
                  aria-label='Fermer'
                  className='-m-2 p-2 text-ink-500 hover:text-ink-950'
                >
                  <FontAwesomeIcon icon={faXmark} className='block h-4 w-4' />
                </button>
              </div>
              {data.pendingAds > 0 && (
                <Link
                  href='/a-valider'
                  className='bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600'
                >
                  {data.pendingAds === 1
                    ? '1 annonce à valider'
                    : `${data.pendingAds} annonces à valider`}
                </Link>
              )}
              <ul className='overflow-y-auto'>
                {data.notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`list-none border-b border-ink-100 text-sm ${
                      n.isRead ? '' : 'bg-brand-50'
                    }`}
                  >
                    <NotificationLine url={n.url}>
                      <span className='block font-semibold'>{n.title}</span>
                      {n.body && (
                        <span className='mt-0.5 block break-words text-ink-600'>
                          {n.body}
                        </span>
                      )}
                      <span className='mt-1 block text-xs text-ink-500'>
                        {date.format(new Date(n.createdAt))}
                      </span>
                    </NotificationLine>
                  </li>
                ))}
                {data.notifications.length === 0 && (
                  <li className='list-none px-4 py-6 text-center text-sm text-ink-500'>
                    Rien pour le moment.
                  </li>
                )}
              </ul>
              {push && pushKey && (
                <div className='border-t border-ink-100 bg-ink-50 px-4 py-3 text-xs text-ink-600'>
                  {message && (
                    <p role='status' className='mb-2 font-semibold'>
                      {message}
                    </p>
                  )}
                  {push === 'on' ? (
                    <div className='flex justify-between gap-3'>
                      <button
                        type='button'
                        onClick={test}
                        className='underline'
                      >
                        Tester
                      </button>
                      <button
                        type='button'
                        onClick={turnOff}
                        className='underline'
                      >
                        Désactiver sur cet appareil
                      </button>
                    </div>
                  ) : push === 'off' ? (
                    <button
                      type='button'
                      onClick={turnOn}
                      className='font-semibold text-brand-500 underline'
                    >
                      Activer les notifications sur cet appareil
                    </button>
                  ) : push === 'blocked' ? (
                    'Notifications bloquées : autorisez-les pour autocentral.tn dans les réglages du navigateur.'
                  ) : push === 'install' ? (
                    <InstallHelp />
                  ) : (
                    'Ce navigateur ne permet pas les notifications.'
                  )}
                </div>
              )}
            </section>
          </div>,
          document.body
        )}

      {isAsking &&
        !isOpen &&
        createPortal(
          <div
            role='dialog'
            aria-labelledby='push-title'
            className='fixed inset-x-3 bottom-3 z-[55] rounded-xl bg-white p-4 text-ink-950 shadow-2xl ring-1 ring-ink-200 sm:left-auto sm:w-96'
          >
            <p id='push-title' className='flex items-center gap-2 font-bold'>
              <FontAwesomeIcon
                icon={faBell}
                className='h-4 w-4 text-brand-500'
              />
              Être prévenu des nouvelles annonces ?
            </p>
            <p className='mt-1.5 text-sm text-ink-600'>
              {push === 'install' ? (
                <InstallHelp />
              ) : (
                'Vous recevez une notification sur cet appareil dès qu’une annonce est à valider.'
              )}
            </p>
            <div className='mt-3 flex justify-end gap-2 text-sm font-semibold'>
              <button
                type='button'
                onClick={later}
                className='rounded-lg px-3 py-2 text-ink-600 hover:bg-ink-50'
              >
                Plus tard
              </button>
              {push === 'off' && (
                <button
                  type='button'
                  onClick={turnOn}
                  className='rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600'
                >
                  Activer
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

function NotificationLine({
  url,
  children
}: {
  url?: string
  children: React.ReactNode
}) {
  return url ? (
    <Link href={url} className='block px-4 py-3 hover:bg-ink-50'>
      {children}
    </Link>
  ) : (
    <div className='px-4 py-3'>{children}</div>
  )
}

function InstallHelp() {
  return (
    <>
      Sur iPhone : appuyez sur{' '}
      <FontAwesomeIcon icon={faArrowUpFromBracket} className='h-3 w-3' />{' '}
      Partager, puis « Sur l&apos;écran d&apos;accueil ». Ouvrez ensuite
      Autocentral depuis cette icône et connectez-vous.
    </>
  )
}
