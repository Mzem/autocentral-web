import { NextRequest } from 'next/server'
import { apiPost } from '../../../api/apiClient'
import { dailyHash, requestIp } from '../_visitor'

const TYPES = ['view', 'call', 'whatsapp', 'source']
const BOTS =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|python|curl|wget/i
const isId = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0 && v.length <= 200

/**
 * Receives the beacons of `_lib/track.ts` and forwards them to the API.
 *
 * The visitor is a one-way hash of IP + browser + day: enough to count a person
 * once per day, no cookie, and neither the IP nor the browser is stored.
 */
export async function POST(req: NextRequest) {
  const done = new Response(null, { status: 204 })
  const userAgent = req.headers.get('user-agent') ?? ''
  if (!userAgent || BOTS.test(userAgent)) return done
  const site = req.headers.get('sec-fetch-site')
  if (site && site !== 'same-origin') return done

  let body: Record<string, unknown> | null
  try {
    body = JSON.parse(await req.text())
  } catch {
    return done
  }
  const type = body?.type
  const postId = isId(body?.postId) ? body?.postId : undefined
  const merchantId = isId(body?.merchantId) ? body?.merchantId : undefined
  if (typeof type !== 'string' || !TYPES.includes(type)) return done
  if (!postId && !merchantId) return done

  const visitor = dailyHash(`${requestIp(req)}|${userAgent}`)

  try {
    await apiPost('lead-events', {
      type,
      visitor,
      ...(postId ? { postId } : { merchantId })
    })
  } catch {
    // Already logged by the http client; nothing useful to tell the browser.
  }
  return done
}
