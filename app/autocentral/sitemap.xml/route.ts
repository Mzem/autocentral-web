import { getSitemapData } from '../../../api/services/sitemap.service'
import { buildSitemap } from '../../_lib/sitemap'

// Not rendered at build time: a deploy must not depend on this API call.
export const dynamic = 'force-dynamic'

const CACHE_SECONDS = 3600

/** https://autocentral.tn/sitemap.xml */
export async function GET() {
  try {
    const xml = buildSitemap(await getSitemapData(CACHE_SECONDS))
    return new Response(xml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': `public, max-age=${CACHE_SECONDS}`
      }
    })
  } catch {
    // Search engines keep the last sitemap they read and come back later.
    return new Response('Sitemap unavailable', {
      status: 503,
      headers: { 'Retry-After': '600', 'Cache-Control': 'no-store' }
    })
  }
}
