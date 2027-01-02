/**
 * Two sites, one Next app (one Scalingo app):
 *
 *  - tunisiancars.com.tn → the workshop: a single page, `app/(tc)/page.tsx`.
 *  - autocentral.tn      → the listings aggregator. Its pages live under
 *    `app/autocentral/`; `middleware.ts` rewrites every request on that host to
 *    this internal prefix, so the browser URL stays clean (`/annonces`…).
 *
 * Neither site links to the other.
 *
 * Because the split is a rewrite (not a `headers()` lookup in a layout), pages
 * stay statically rendered / ISR on both sites.
 */
export const TC_URL = 'https://tunisiancars.com.tn'
export const AC_URL = 'https://autocentral.tn'

/** Internal route prefix of the Autocentral tree (never visible in the URL). */
export const AC_PREFIX = '/autocentral'

/** Merchant id of the Tunisian Cars showroom in the API. */
export const TC_MERCHANT_ID = 'tunisian-cars'

/**
 * Sellers whose listings show their contact everywhere: the region and the
 * "Appeler" + WhatsApp buttons on the cards, the phone numbers in the detail.
 * The Tunisian Cars account manages them (add / edit / hide / sold), as well as
 * the sellers who connected their Facebook Page (`merchant.isConnected`).
 * The home is not tied to them: it shows what the admin starred.
 */
export const FEATURED_MERCHANT_IDS: readonly string[] = [
  'best-auto',
  'tunisian-cars'
]
export const isFeaturedMerchant = (merchantId?: string | null): boolean =>
  !!merchantId && FEATURED_MERCHANT_IDS.includes(merchantId)

/** Sellers with a page here: the two above and those who connected their Page. */
export const isPartnerSeller = (merchant?: {
  id: string
  isConnected?: boolean
}): boolean => isFeaturedMerchant(merchant?.id) || !!merchant?.isConnected

/** Seller of the ads sent by the visitors, without a page of its own. */
export const PRIVATE_SELLERS_ID = 'vendeurs-particuliers'

/** Test accounts: their page stays reachable but out of search engines. */
export const NOINDEX_MERCHANT_IDS: readonly string[] = [
  'testeur',
  'testing-account'
]

export type ContactNumber = { display: string; intl: string; e164: string }

/** WhatsApp line for the sellers who want to join (`/connecter-ma-page`). */
export const PARTNERS_PHONE: ContactNumber = {
  display: '24 660 559',
  intl: '21624660559',
  e164: '+21624660559'
}

/** The one public Tunisian Cars number (calls + WhatsApp). */
export const TC_PHONE = {
  display: '98 192 053',
  intl: '21698192053',
  e164: '+21698192053'
}
export const TC_WHATSAPP_URL = `https://wa.me/${TC_PHONE.intl}`

/**
 * Browser-visible path for a pathname that may carry the internal Autocentral
 * prefix. `usePathname()` returns the internal path when a page is prerendered
 * (build / ISR) but the clean one in the browser, so anything rendered from the
 * pathname must go through this to hydrate without a mismatch.
 */
export function visiblePath(pathname: string | null | undefined): string {
  const p = pathname ?? '/'
  if (p === AC_PREFIX) return '/'
  return p.startsWith(AC_PREFIX + '/') ? p.slice(AC_PREFIX.length) : p
}
