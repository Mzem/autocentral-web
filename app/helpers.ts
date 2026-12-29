import { GetCarPostsFilters } from '../api/services/car-posts.service'
import { Color, Fuel, InteriorType } from './types'

export function sortByStringField<T extends Record<string, any>>(
  array: Array<T>,
  fieldName: string,
  order = 'asc'
): Array<T> {
  return array.sort((a, b) => {
    const fieldA =
      a[fieldName] && typeof a[fieldName] === 'string'
        ? a[fieldName].toLowerCase()
        : undefined
    const fieldB =
      b[fieldName] && typeof b[fieldName] === 'string'
        ? b[fieldName].toLowerCase()
        : undefined

    if (!fieldA && !fieldB) return 0
    if (!fieldA) {
      return 1
    }
    if (!fieldB) {
      return -1
    }

    if (fieldA < fieldB) {
      return order === 'asc' ? -1 : 1
    }
    if (fieldA > fieldB) {
      return order === 'asc' ? 1 : -1
    }
    return 0
  })
}

export function fromQueryParamsToGetCarPostsFilters(
  searchParamsRecord?: Record<string, string | string[] | number | undefined>,
  searchParamsURL?: URLSearchParams
): GetCarPostsFilters {
  function getParamValueString(key: string): string | undefined {
    return searchParamsRecord?.[key] &&
      typeof searchParamsRecord[key] === 'string'
      ? searchParamsRecord[key]
      : searchParamsURL?.get(key) || undefined
  }
  function getParamValueNumber(key: string): number | undefined {
    return (
      Number(searchParamsRecord?.[key] ?? searchParamsURL?.get(key)) ||
      undefined
    )
  }
  function getParamValueStringArray(key: string): string[] {
    return searchParamsRecord?.[key] && Array.isArray(searchParamsRecord[key])
      ? searchParamsRecord[key]
      : searchParamsURL?.getAll(key) ||
          [getParamValueString(key)]
            .filter((e) => e !== undefined)
            .filter((e) => e)
  }
  function getParamValueBoolean(key: string): boolean {
    return (
      searchParamsRecord?.[key] === 'true' ||
      searchParamsURL?.get(key) === 'true'
    )
  }
  // Tri-state: undefined when the param is absent (so "seller: all" stays the
  // default instead of collapsing to false → "private").
  function getParamValueTristate(key: string): boolean | undefined {
    const v = searchParamsRecord?.[key] ?? searchParamsURL?.get(key)
    if (v === 'true') return true
    if (v === 'false') return false
    return undefined
  }
  return {
    page: Number(searchParamsRecord?.page ?? searchParamsURL?.get('page')) || 1,
    merchantId: getParamValueString('merchantId'),
    make: getParamValueString('make'),
    model: getParamValueString('model'),
    regionIds: getParamValueStringArray('regionIds'),
    fuel: getParamValueStringArray('fuel') as Fuel[],
    color: getParamValueStringArray('color') as Color[],
    interiorType: getParamValueStringArray('interiorType') as InteriorType[],
    maxPrice: getParamValueNumber('maxPrice'),
    minPrice: getParamValueNumber('minPrice'),
    maxKm: getParamValueNumber('maxKm'),
    minKm: getParamValueNumber('minKm'),
    maxYear: getParamValueNumber('maxYear'),
    minYear: getParamValueNumber('minYear'),
    maxCV: getParamValueNumber('maxCV'),
    minCV: getParamValueNumber('minCV'),
    alarm: getParamValueBoolean('alarm'),
    keyless: getParamValueBoolean('keyless'),
    camera: getParamValueBoolean('camera'),
    isShop: getParamValueTristate('isShop'),
    isAuto: getParamValueBoolean('isAuto'),
    gearbox: getParamValueString('gearbox'),
    firstOwner: getParamValueBoolean('firstOwner'),
    exchange: getParamValueBoolean('exchange'),
    leasing: getParamValueBoolean('leasing'),
    fcr: getParamValueBoolean('fcr'),
    q: getParamValueString('q') || '',
    // "Élargir à toutes les annonces": without it the /api/car-posts route
    // dropped the flag and the API always kept its 4-month window.
    broaden: getParamValueBoolean('broaden'),
    includeRemoved: getParamValueBoolean('includeRemoved')
  }
}

export function dotNumber(
  nbOrString?: number | null | string
): string | undefined {
  let nb: number | null | undefined
  if (typeof nbOrString === 'string') {
    nb = Number(nbOrString)
  } else {
    nb = nbOrString
  }

  if (nb === 0) return nb.toString()
  if (!nb) return
  if (nb >= 10000) return nb.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return nb.toString()
}

/**
 * Label for a listing without a set price: Tunisian Cars' own listings say
 * "Prix sur demande"; every other source keeps the classic "Prix N.C.".
 */
/** Shown for a listing without a price (except Tunisian Cars ones). */
export const NO_PRICE_TEXT = 'Prix N.C.'

export function noPriceText(merchantId?: string): string {
  return merchantId === 'tunisian-cars' ? 'Prix sur demande' : NO_PRICE_TEXT
}

export function fromNameToId(name?: string): string {
  return (
    name
      ?.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics (accents)
      .replace(/[^\w\s]/g, '') // Remove non alphanumeric
      .replace(/\s+/g, ' ') // Remove multiple whitespaces
      .toLowerCase()
      .trim()
      .replace(/ /g, '-') ?? ''
  )
}
