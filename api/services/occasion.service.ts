import { apiGet, SELLERS_TAG } from '../apiClient'
import { ApiError } from '../httpClient'
import type { CarPostListItem } from './car-posts.service'

interface NamedId {
  id: string
  name: string
}

/** Link to another "used cars" page. */
export interface OccasionLink {
  /** Path under /occasion, e.g. "renault/clio/tunis". */
  path: string
  make?: string
  model?: string
  region?: string
  count: number
}

/** Used cars of a make, a model and / or a region (`/occasion/…`). */
export interface OccasionPage {
  path: string
  make?: NamedId
  model?: NamedId
  region?: NamedId
  /** Enough ads for the page to be worth indexing. */
  isIndexable: boolean
  count: number
  pageCount: number
  /** Ads with a usable price. The prices are absent when there are too few. */
  pricedCount: number
  medianPrice?: number
  /** Half of the ads are between these two prices. */
  lowPrice?: number
  highPrice?: number
  medianKm?: number
  /** Median price per model year, newest first (model pages only). */
  years: { year: number; count: number; medianPrice: number }[]
  makes: OccasionLink[]
  models: OccasionLink[]
  regions: OccasionLink[]
  /** Buying guide of the model, or of the make. */
  guidePath?: string
  /** The same model, sold new today. */
  newModel?: {
    makeId: string
    slug: string
    name: string
    image?: string
    minPrice?: number
  }
  posts: CarPostListItem[]
}

const PAGE_CACHE_SECONDS = 900
const LINKS_CACHE_SECONDS = 3600

/** undefined: no such page (unknown make, no ad left…). */
export async function getOccasionPage(
  path: string,
  page: number
): Promise<OccasionPage | undefined> {
  try {
    const { content } = await apiGet<OccasionPage>(
      `occasion/page?path=${encodeURIComponent(path)}&page=${page}`,
      PAGE_CACHE_SECONDS,
      [SELLERS_TAG]
    )
    return content
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 404) return undefined
    throw e
  }
}

/** Pages an ad belongs to, the widest first. Never breaks the page of the ad. */
export async function getOccasionLinks(post: {
  make?: string
  model?: string
  regionId?: string
}): Promise<OccasionLink[]> {
  if (!post.make) return []
  const query = new URLSearchParams({ make: post.make })
  if (post.model) query.set('model', post.model)
  if (post.regionId) query.set('regionId', post.regionId)
  try {
    const { content } = await apiGet<OccasionLink[]>(
      `occasion/links?${query}`,
      LINKS_CACHE_SECONDS
    )
    return content
  } catch {
    console.error('GET occasion links error')
    return []
  }
}
