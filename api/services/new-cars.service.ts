import { apiGet } from '../apiClient'
import { ApiError } from '../httpClient'
import type { CarPostListItem } from './car-posts.service'

/** New-car catalogue ("prix du neuf"), from automobile.tn + price history. */
export interface NewCarMake {
  id: string
  name: string
  logo?: string
  carMakeId?: string
  isChinese: boolean
  /** Models on sale today. */
  nbModels: number
  /** Models no longer sold. */
  nbDiscontinued: number
  /** false = no longer sold new in Tunisia. */
  isAvailable: boolean
  minPrice?: number
}

export interface NewCarModel {
  id: string
  slug: string
  name: string
  image?: string
  minPrice?: number
  isAvailable: boolean
  nbVersions: number
  nbDiscontinuedVersions: number
  /** Older versions and/or several dated prices. */
  hasHistory: boolean
  firstYear?: number
  lastYear?: number
}

export interface NewCarPricePoint {
  date: string
  price: number
}

export interface NewCarVersion {
  id: string
  slug: string
  name: string
  price?: number
  isAvailable: boolean
  image?: string
  fuel?: string
  gearbox?: string
  body?: string
  cv?: number
  hp?: number
  cc?: number
  transmission?: string
  doors?: number
  seats?: number
  url?: string
  specs?: Record<string, Record<string, string>>
  prices: NewCarPricePoint[]
}

/** Used cars of a make or a model, summed up. */
export interface UsedSummary {
  /** Path of its page under /occasion. */
  path: string
  name: string
  count: number
  isIndexable: boolean
  medianPrice?: number
  lowPrice?: number
  highPrice?: number
  medianKm?: number
}

export interface NewCarMakeDetail {
  make: NewCarMake
  models: NewCarModel[]
  used?: UsedSummary
  /** Its page among the buying guides. */
  guidePath?: string
}

export interface NewCarModelDetail {
  make: NewCarMake
  model: NewCarModel
  versions: NewCarVersion[]
  /** "À partir de" price over time, every source merged. */
  priceHistory: NewCarPricePoint[]
  priceSources: string[]
  /** Used cars of the same model, and a few of their ads. */
  used?: UsedSummary
  usedPosts: CarPostListItem[]
  /** Its page among the buying guides ("renault/clio"). */
  guidePath?: string
}

/** Makes the catalogue holds twice: the old address leads to the right one. */
export const MERGED_NEW_MAKES: Record<string, string> = {
  'baic-yx': 'baic',
  'mg-motors': 'mg',
  mitsubishi1: 'mitsubishi',
  mitsubishi2: 'mitsubishi'
}

/**
 * Shown on a used listing: the new car it was. `id` / `name` are empty when
 * only the model is known (older car): the button opens the model sheet.
 */
export interface NewVersionSummary {
  id: string
  name: string
  makeId: string
  makeName: string
  modelSlug: string
  modelName: string
  image?: string
  price?: number
  isAvailable: boolean
  priceAtYear?: { year: number; price: number }
}

// The catalogue changes once a night: an hour of cache is plenty.
const CACHE_SECONDS = 3600

// Errors are NOT turned into an empty list: the pages are ISR, and a failed
// regeneration keeps serving the last good page instead of caching an empty one.
export async function getNewCarMakes(): Promise<NewCarMake[]> {
  const { content } = await apiGet<NewCarMake[]>(
    'new-cars/makes',
    CACHE_SECONDS
  )
  return Array.isArray(content) ? content : []
}

export async function getNewCarMake(
  makeId: string
): Promise<NewCarMakeDetail | undefined> {
  try {
    const { content } = await apiGet<NewCarMakeDetail>(
      `new-cars/makes/${encodeURIComponent(makeId)}`,
      CACHE_SECONDS
    )
    return content
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 404) return undefined
    throw e
  }
}

export async function getNewCarModel(
  makeId: string,
  modelSlug: string
): Promise<NewCarModelDetail | undefined> {
  try {
    const { content } = await apiGet<NewCarModelDetail>(
      `new-cars/makes/${encodeURIComponent(makeId)}/models/${encodeURIComponent(
        modelSlug
      )}`,
      CACHE_SECONDS
    )
    return content
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 404) return undefined
    throw e
  }
}

/** Local SVG logo when we have one, else the catalogue's. */
export function makeLogo(
  make: Pick<NewCarMake, 'carMakeId' | 'logo'>,
  localIds: Set<string>
): string | undefined {
  if (make.carMakeId && localIds.has(make.carMakeId))
    return `/car-makes/${make.carMakeId}.svg`
  return make.logo
}

/**
 * automobile.tn serves each picture as "max" (316 px wide) and "big" (800 px,
 * the largest): always use the big one so cards / headers stay sharp.
 */
export function sharpImage(url: string | undefined): string | undefined {
  return url?.replace(
    'catalogue.automobile.tn/max/',
    'catalogue.automobile.tn/big/'
  )
}
