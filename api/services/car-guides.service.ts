import { apiGet, SELLERS_TAG } from '../apiClient'
import { ApiError } from '../httpClient'
import type { CarPostListItem } from './car-posts.service'
import type { UsedSummary } from './new-cars.service'

/** Buying guides: one page per make and per model (`/fiche-technique/…`). */
export interface GuideMake {
  id: string
  name: string
  /** Logo of the new-car catalogue, for the makes without a local one. */
  logo?: string
  category?: string
}

export interface GuideMakeItem extends GuideMake {
  nbModels: number
  /** Recent used-car ads. */
  nbPosts: number
  isChinese?: boolean
}

export interface GuideModelItem {
  slug: string
  name: string
  image?: string
  /** Lowest new price, for a model on sale today. */
  newPrice?: number
  isOnSale: boolean
  nbPosts: number
  usedPrice?: number
  hasReliability: boolean
}

export interface GuideMakeDetail {
  make: GuideMake
  models: GuideModelItem[]
  used?: UsedSummary
  /** Its page under /neuf, when it sells new cars. */
  newMakeId?: string
}

export type ReliabilityVerdict = 'fiable' | 'correct' | 'surveiller' | 'eviter'

/** What the press and the owners say about an engine. */
export interface EngineReliability {
  id: string
  name: string
  verdict: ReliabilityVerdict
  summary: string
  checks: string[]
  sources: { label: string; url: string }[]
}

/** An engine as the sellers write it: "Essence 1.2". */
export interface GuideCommonEngine {
  fuel: string
  cylinder?: string
  nbPosts: number
  /** Absent when this size hides several engines, or unknown ones. */
  verdict?: ReliabilityVerdict
  sheetIds: string[]
  /** Fiscal power most seen in the ads, and its yearly road tax in dinars. */
  cv?: number
  tax?: number
  /** Liters per 100 km announced by the constructor, and their price. */
  liters?: number
  cost?: number
}

export interface GuideGeneration {
  fromYear?: number
  toYear?: number
  engines: {
    id: string
    name: string
    fuel?: string
    hp?: number
    verdict?: ReliabilityVerdict
  }[]
}

export interface GuideNewModel {
  makeId: string
  slug: string
  name: string
  image?: string
  minPrice?: number
  isAvailable: boolean
}

export interface GuideModelDetail {
  make: GuideMake
  slug: string
  name: string
  image?: string
  /** Enough to say for the page to be worth indexing. */
  isIndexable: boolean
  reliability: (EngineReliability & { nbPosts: number })[]
  commonEngines: GuideCommonEngine[]
  generations: GuideGeneration[]
  /** Yearly road tax of the fiscal powers seen on this model. */
  taxes: { fuel: string; cv: number; price: number }[]
  /** Liters and dinars per 100 km. */
  consumptions: { fuel: string; liters: number; cost: number }[]
  newModels: GuideNewModel[]
  used?: UsedSummary & {
    years: { year: number; count: number; medianPrice: number }[]
  }
  posts: CarPostListItem[]
  otherModels: GuideModelItem[]
}

const LIST_CACHE_SECONDS = 3600
// The page of a model shows ads.
const MODEL_CACHE_SECONDS = 900

export async function getGuideMakes(): Promise<GuideMakeItem[]> {
  const { content } = await apiGet<GuideMakeItem[]>(
    'car-guides',
    LIST_CACHE_SECONDS
  )
  return Array.isArray(content) ? content : []
}

/** undefined: no such page. */
async function getOrUndefined<T>(
  path: string,
  cacheInSeconds: number
): Promise<T | undefined> {
  try {
    const { content } = await apiGet<T>(path, cacheInSeconds, [SELLERS_TAG])
    return content
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 404) return undefined
    throw e
  }
}

export const getGuideMake = (
  makeId: string
): Promise<GuideMakeDetail | undefined> =>
  getOrUndefined(`car-guides/${encodeURIComponent(makeId)}`, LIST_CACHE_SECONDS)

export const getGuideModel = (
  makeId: string,
  slug: string
): Promise<GuideModelDetail | undefined> =>
  getOrUndefined(
    `car-guides/${encodeURIComponent(makeId)}/${encodeURIComponent(slug)}`,
    MODEL_CACHE_SECONDS
  )
