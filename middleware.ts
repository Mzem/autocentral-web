import { NextRequest, NextResponse } from 'next/server'

/**
 * Two sites, one app (see app/_lib/site.ts):
 *
 *  - tunisiancars.com.tn → one page, the home (`app/(tc)/page.tsx`).
 *  - autocentral.tn      → pages under `app/autocentral/`. Every request on that
 *    domain is REWRITTEN here to the internal `/autocentral` prefix; the URL in
 *    the browser stays clean ("/", "/annonces", "/encheres"…).
 *
 * A rewrite (rather than reading the host in a layout) keeps the pages static /
 * ISR on both sites.
 */
const AC_PREFIX = '/autocentral'
const AC_ORIGIN = 'https://autocentral.tn'

// Preview switch for hosts that are neither production domain (localhost, the
// *.scalingo.io address): `?__site=autocentral` shows the Autocentral site
// there, `?__site=tunisiancars` goes back. Ignored on the real domains.
const PREVIEW_PARAM = '__site'
const PREVIEW_COOKIE = '__site'

function requestHost(req: NextRequest): string {
  const raw =
    req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? ''
  return raw.split(',')[0].trim().toLowerCase().replace(/:\d+$/, '')
}

const isAcDomain = (host: string) =>
  host === 'autocentral.tn' || host.endsWith('.autocentral.tn')
const isTcDomain = (host: string) =>
  host === 'tunisiancars.com.tn' || host.endsWith('.tunisiancars.com.tn')

export function middleware(req: NextRequest) {
  const host = requestHost(req)
  const { pathname, search } = req.nextUrl
  const production = isAcDomain(host) || isTcDomain(host)

  // ── Preview switch (non-production hosts only) ──
  if (!production) {
    const pick = req.nextUrl.searchParams.get(PREVIEW_PARAM)
    if (pick) {
      const url = req.nextUrl.clone()
      url.searchParams.delete(PREVIEW_PARAM)
      const res = NextResponse.redirect(url)
      if (pick === 'autocentral') {
        res.cookies.set(PREVIEW_COOKIE, 'autocentral', { path: '/' })
      } else {
        res.cookies.delete(PREVIEW_COOKIE)
      }
      return res
    }
  }

  // One hostname per site: "www." is a duplicate for search engines, so it is
  // redirected (permanently) to the bare domain, same path and query.
  if (production && host.startsWith('www.')) {
    const url = req.nextUrl.clone()
    url.host = host.slice(4)
    url.protocol = 'https'
    url.port = ''
    return NextResponse.redirect(url, 308)
  }

  const isAutocentral =
    isAcDomain(host) ||
    (!production &&
      (host === 'autocentral.localhost' ||
        req.cookies.get(PREVIEW_COOKIE)?.value === 'autocentral'))

  const prefixed =
    pathname === AC_PREFIX || pathname.startsWith(AC_PREFIX + '/')

  // ───────────── autocentral.tn ─────────────
  if (isAutocentral) {
    // The internal prefix must never show up in a URL.
    if (prefixed) {
      const url = req.nextUrl.clone()
      url.pathname = pathname.slice(AC_PREFIX.length) || '/'
      return NextResponse.redirect(url, 308)
    }
    const url = req.nextUrl.clone()
    url.pathname =
      pathname === '/favicon.ico'
        ? `${AC_PREFIX}/favicon/favicon.ico`
        : // pages, plus robots.txt / sitemap.xml (public/autocentral/…)
          AC_PREFIX + (pathname === '/' ? '' : pathname)
    return NextResponse.rewrite(url)
  }

  // ───────────── tunisiancars.com.tn ─────────────
  if (prefixed) {
    // The Autocentral tree belongs to its own domain. (Left reachable on
    // non-production hosts, handy to look at it without the preview switch.)
    if (isTcDomain(host)) {
      const rest = pathname.slice(AC_PREFIX.length) || '/'
      return NextResponse.redirect(AC_ORIGIN + rest + search, 308)
    }
    return NextResponse.next()
  }

  if (pathname === '/favicon.ico') {
    const url = req.nextUrl.clone()
    url.pathname = '/favicon/favicon.ico'
    return NextResponse.rewrite(url)
  }

  // The workshop page is now the home.
  if (pathname === '/atelier') {
    const url = req.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url, 308)
  }

  // The listings site used to live on this domain and Google still knows those
  // URLs: they are redirected permanently, so autocentral.tn inherits their
  // ranking. No page links to them. Anything else is a plain 404.
  if (isTcDomain(host) && isMovedToAutocentral(pathname)) {
    return NextResponse.redirect(AC_ORIGIN + pathname + search, 308)
  }

  return NextResponse.next()
}

// Pages that only ever belonged to Tunisian Cars, now removed.
const REMOVED_TC_PAGES = ['/vente', '/produits', '/login']

/** Old listings-site URLs: search, listings, sellers, auctions, car specs. */
function isMovedToAutocentral(pathname: string): boolean {
  if (REMOVED_TC_PAGES.includes(pathname)) return false
  if (/^\/annonces\/(moto|nouveau|moto-nouveau)(\/|$)/.test(pathname))
    return false
  return (
    /^\/(annonces|fiche-technique)(\/|$)/.test(pathname) ||
    // /vendeurs, /encheres, /estimation and the sellers' pages (/kamel-auto).
    /^\/[a-z0-9-]+$/.test(pathname)
  )
}

export const config = {
  matcher: [
    // Per-site files served under the same public URL.
    '/robots.txt',
    '/sitemap.xml',
    '/favicon.ico',
    // Every page: skip API routes, Next internals and files (anything whose
    // last segment has an extension, i.e. the content of /public).
    '/((?!api/|_next/|.*\\.[^/]+$).*)'
  ]
}
