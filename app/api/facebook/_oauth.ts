import type { NextRequest } from 'next/server'
import { AC_URL } from '../../_lib/site'

/** Ties Facebook's answer to the browser that started the login (CSRF). */
export const STATE_COOKIE = 'fb_oauth_state'

/** Public origin: the request's own url is the internal one behind the proxy. */
export function publicOrigin(req: NextRequest): string {
  if (process.env.NODE_ENV === 'production') return AC_URL
  return `http://${req.headers.get('host') ?? 'localhost:3000'}`
}

/** Must be listed in the "Valid OAuth redirect URIs" of the Meta app. */
export const redirectUri = (req: NextRequest): string =>
  `${publicOrigin(req)}/api/facebook/callback`

export type ConnectStatus = 'ok' | 'annule' | 'aucune-page' | 'refus' | 'erreur'

export function resultUrl(
  req: NextRequest,
  status: ConnectStatus,
  merchantIds: string[] = []
): URL {
  const url = new URL('/connecter-ma-page', publicOrigin(req))
  url.searchParams.set('statut', status)
  if (merchantIds.length > 0)
    url.searchParams.set('vendeurs', merchantIds.join(','))
  return url
}
