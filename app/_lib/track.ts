import { getMerchantKey } from './useMerchantKey'

export type TrackType = 'view' | 'call' | 'whatsapp' | 'source'

export type TrackTarget = { postId?: string; merchantId?: string }

/**
 * Records a listing view or a contact click in our own database (the figures of
 * /stats, shown to the sellers), and the contact clicks in Google Analytics.
 *
 * `sendBeacon` survives the page being left for the dialer, WhatsApp or the
 * original listing. Never throws: tracking must not break a button. A logged-in
 * merchant is not counted.
 */
export function track(type: TrackType, target: TrackTarget): void {
  try {
    if (getMerchantKey()) return
    const body = JSON.stringify({ type, ...target })
    if (!navigator.sendBeacon?.('/api/track', body)) {
      fetch('/api/track', { method: 'POST', body, keepalive: true }).catch(
        () => {}
      )
    }
    if (type !== 'view') {
      const { gtag } = window as unknown as {
        gtag?: (...args: unknown[]) => void
      }
      gtag?.('event', `contact_${type}`, {
        post_id: target.postId,
        merchant_id: target.merchantId
      })
    }
  } catch {
    // Ignored on purpose.
  }
}
