import type { SitemapData } from '../../api/services/sitemap.service'
import { guideHref } from './guide'
import { occasionHref } from './occasion'
import { AC_URL, NOINDEX_MERCHANT_IDS } from './site'

const STATIC_PATHS = [
  '',
  '/annonces',
  '/occasion',
  '/neuf',
  '/estimation',
  '/vendeurs',
  '/encheres',
  '/fiche-technique'
]

const escapeXml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

/**
 * sitemap.xml of autocentral.tn: the fixed pages, then the used cars by
 * make, model and region, the buying guides, the new cars, the professional sellers and the recent
 * ads. `lastmod` only where a real date is
 * known: Google ignores it on a site where it is made up.
 */
export function buildSitemap(data: SitemapData): string {
  const e = encodeURIComponent
  const makeIds = Array.from(new Set(data.newModels.map((m) => m.makeId)))
  const urls: { path: string; date?: string }[] = [
    ...STATIC_PATHS.map((path) => ({ path })),
    ...data.occasionPages.map((p) => ({
      path: occasionHref(p.path),
      date: p.date
    })),
    ...(data.guidePaths ?? []).map((path) => ({ path: guideHref(path) })),
    ...makeIds.map((id) => ({ path: `/neuf/${e(id)}` })),
    ...data.newModels.map((m) => ({
      path: `/neuf/${e(m.makeId)}/${e(m.slug)}`
    })),
    ...data.merchantIds
      .filter((id) => !NOINDEX_MERCHANT_IDS.includes(id))
      .map((id) => ({ path: `/${e(id)}` })),
    ...data.posts.map((p) => ({ path: `/annonces/${e(p.id)}`, date: p.date }))
  ]
  const lines = urls.map(
    ({ path, date }) =>
      `<url><loc>${escapeXml(AC_URL + path)}</loc>${
        date ? `<lastmod>${escapeXml(date)}</lastmod>` : ''
      }</url>`
  )
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...lines,
    '</urlset>',
    ''
  ].join('\n')
}
